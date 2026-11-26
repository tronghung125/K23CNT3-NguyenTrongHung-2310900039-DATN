using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using LibriMini.Api.Data;
using LibriMini.Api.DTOs;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace LibriMini.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly LibriMiniDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly PasswordHasher<string> _passwordHasher;

        public AuthController(
            LibriMiniDbContext context,
            IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
            _passwordHasher = new PasswordHasher<string>();
        }

        // POST: api/Auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            string accountId = dto.AccountId.Trim();
            string accountType = dto.AccountType;

            string role;
            string storedPassword;

            // Đăng nhập bằng tài khoản quản trị viên
            if (accountType == "Admin")
            {
                var admin = await _context.AdministratorAccounts
                    .FirstOrDefaultAsync(a =>
                        a.AdministratorId == accountId);

                if (admin == null)
                {
                    return Unauthorized(new
                    {
                        message = "Mã tài khoản hoặc mật khẩu không chính xác."
                    });
                }

                storedPassword = admin.PassWordAdmin;

                if (!VerifyPassword(
                    accountId,
                    storedPassword,
                    dto.Password))
                {
                    return Unauthorized(new
                    {
                        message = "Mã tài khoản hoặc mật khẩu không chính xác."
                    });
                }

                role = "Admin";
            }
            // Đăng nhập bằng tài khoản nhân viên
            else if (accountType == "Employee")
            {
                var employeeAccount = await _context.EmployeeAccounts
                    .FirstOrDefaultAsync(e =>
                        e.EmployeeId == accountId);

                if (employeeAccount == null)
                {
                    return Unauthorized(new
                    {
                        message = "Mã tài khoản hoặc mật khẩu không chính xác."
                    });
                }

                // Kiểm tra trạng thái tài khoản
                if (employeeAccount.StatusAcount != "Hoạt động")
                {
                    return Unauthorized(new
                    {
                        message = "Tài khoản nhân viên đã bị khóa hoặc không hoạt động."
                    });
                }

                storedPassword = employeeAccount.PassWordEm;

                if (!VerifyPassword(
                    accountId,
                    storedPassword,
                    dto.Password))
                {
                    return Unauthorized(new
                    {
                        message = "Mã tài khoản hoặc mật khẩu không chính xác."
                    });
                }

                role = "Employee";
            }
            else
            {
                return BadRequest(new
                {
                    message = "Loại tài khoản không hợp lệ."
                });
            }

            // Tạo JWT Token
            var token = GenerateJwtToken(accountId, role);

            return Ok(new LoginResponseDto
            {
                AccountId = accountId,
                AccountType = role,
                Token = token.Token,
                ExpiresAt = token.ExpiresAt
            });
        }

        // Kiểm tra mật khẩu, không thay đổi mật khẩu trong Database
        private bool VerifyPassword(
            string accountId,
            string storedPassword,
            string inputPassword)
        {
            PasswordVerificationResult result;

            // Thử xác thực mật khẩu đã được băm
            try
            {
                result = _passwordHasher.VerifyHashedPassword(
                    accountId,
                    storedPassword,
                    inputPassword
                );
            }
            catch (FormatException)
            {
                // Mật khẩu lưu trong Database không phải chuỗi hash
                result = PasswordVerificationResult.Failed;
            }

            // Mật khẩu hash hợp lệ
            if (result == PasswordVerificationResult.Success ||
                result == PasswordVerificationResult.SuccessRehashNeeded)
            {
                return true;
            }

            // Kiểm tra mật khẩu lưu dạng văn bản thuần
            return string.Equals(
                storedPassword,
                inputPassword,
                StringComparison.Ordinal);
        }

        // Tạo JWT Token
        private (string Token, DateTime ExpiresAt) GenerateJwtToken(
            string accountId,
            string role)
        {
            var key = _configuration["Jwt:Key"]
                ?? throw new InvalidOperationException(
                    "Chưa cấu hình Jwt:Key.");

            var issuer = _configuration["Jwt:Issuer"]
                ?? throw new InvalidOperationException(
                    "Chưa cấu hình Jwt:Issuer.");

            var audience = _configuration["Jwt:Audience"]
                ?? throw new InvalidOperationException(
                    "Chưa cấu hình Jwt:Audience.");

            var duration = _configuration.GetValue<int>(
                "Jwt:DurationInMinutes"
            );

            if (duration <= 0)
            {
                duration = 60;
            }

            var expiresAt = DateTime.UtcNow.AddMinutes(duration);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, accountId),
                new Claim(ClaimTypes.Name, accountId),
                new Claim(ClaimTypes.Role, role),
                new Claim("AccountType", role)
            };

            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key)
            );

            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256
            );

            var jwt = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: expiresAt,
                signingCredentials: credentials
            );

            var token = new JwtSecurityTokenHandler()
                .WriteToken(jwt);

            return (token, expiresAt);
        }
    }
}