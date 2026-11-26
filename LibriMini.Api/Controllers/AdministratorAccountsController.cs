
using LibriMini.Api.Data;
using LibriMini.Api.DTOs;
using LibriMini.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LibriMini.Api.Controllers
{
[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class AdministratorAccountsController : ControllerBase
    {
        private readonly LibriMiniDbContext _context;

        public AdministratorAccountsController(LibriMiniDbContext context)
        {
            _context = context;
        }

        // GET: api/AdministratorAccounts
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AdministratorAccountDto>>> GetAdministratorAccounts()
        {
            var accounts = await _context.AdministratorAccounts
                .Select(a => new AdministratorAccountDto
                {
                    AdministratorId = a.AdministratorId
                })
                .ToListAsync();

            return Ok(accounts);
        }

        // GET: api/AdministratorAccounts/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<AdministratorAccountDto>> GetAdministratorAccount(string id)
        {
            var account = await _context.AdministratorAccounts
                .Where(a => a.AdministratorId == id)
                .Select(a => new AdministratorAccountDto
                {
                    AdministratorId = a.AdministratorId
                })
                .FirstOrDefaultAsync();

            if (account == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy tài khoản quản trị viên."
                });
            }

            return Ok(account);
        }

        // POST: api/AdministratorAccounts
        [HttpPost]
        public async Task<ActionResult<AdministratorAccountDto>> CreateAdministratorAccount(
            CreateAdministratorAccountDto dto)
        {
            var exists = await _context.AdministratorAccounts
                .AnyAsync(a => a.AdministratorId == dto.AdministratorId);

            if (exists)
            {
                return Conflict(new
                {
                    message = "Mã quản trị viên đã tồn tại."
                });
            }

            var account = new AdministratorAccount
            {
                AdministratorId = dto.AdministratorId,
                PassWordAdmin = dto.PassWordAdmin
            };

            _context.AdministratorAccounts.Add(account);

            await _context.SaveChangesAsync();

            var result = new AdministratorAccountDto
            {
                AdministratorId = account.AdministratorId
            };

            return CreatedAtAction(
                nameof(GetAdministratorAccount),
                new { id = account.AdministratorId },
                result);
        }

        // PUT: api/AdministratorAccounts/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAdministratorAccount(
            string id,
            UpdateAdministratorAccountDto dto)
        {
            var account = await _context.AdministratorAccounts
                .FirstOrDefaultAsync(a => a.AdministratorId == id);

            if (account == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy tài khoản quản trị viên."
                });
            }

            account.PassWordAdmin = dto.PassWordAdmin;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/AdministratorAccounts/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAdministratorAccount(string id)
        {
            var account = await _context.AdministratorAccounts
                .FirstOrDefaultAsync(a => a.AdministratorId == id);

            if (account == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy tài khoản quản trị viên."
                });
            }

            _context.AdministratorAccounts.Remove(account);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
