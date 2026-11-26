
using System.Text;
using System.Security.Claims;
using LibriMini.Api.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// Đăng ký Controllers
builder.Services.AddControllers();

// Cấu hình CORS cho phép ReactJS truy cập API
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// Đăng ký OpenAPI
builder.Services.AddOpenApi();

// Cấu hình kết nối SQL Server bằng Entity Framework Core
builder.Services.AddDbContext<LibriMiniDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

// Cấu hình JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Chưa cấu hình Jwt:Key.");

var jwtIssuer = builder.Configuration["Jwt:Issuer"]
    ?? throw new InvalidOperationException("Chưa cấu hình Jwt:Issuer.");

var jwtAudience = builder.Configuration["Jwt:Audience"]
    ?? throw new InvalidOperationException("Chưa cấu hình Jwt:Audience.");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,

        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,

        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(jwtKey)
        ),

        ClockSkew = TimeSpan.Zero
    };

    // Kiểm tra trạng thái tài khoản mỗi lần xác thực Token
    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = async context =>
        {
            var accountType = context.Principal?
                .FindFirst("AccountType")?.Value;

            var accountId = context.Principal?
                .FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrWhiteSpace(accountType) ||
                string.IsNullOrWhiteSpace(accountId))
            {
                context.Fail("Token không chứa thông tin tài khoản.");
                return;
            }

            // Chỉ kiểm tra trạng thái tài khoản Employee
            if (accountType == "Employee")
            {
                var dbContext = context.HttpContext.RequestServices
                    .GetRequiredService<LibriMiniDbContext>();

                var employeeAccount = await dbContext.EmployeeAccounts
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.EmployeeId == accountId);

                if (employeeAccount == null ||
                    employeeAccount.StatusAcount != "Hoạt động")
                {
                    context.Fail(
                        "Tài khoản nhân viên đã bị khóa hoặc không tồn tại."
                    );
                }
            }
            else if (accountType != "Admin")
            {
                context.Fail("Loại tài khoản không hợp lệ.");
            }
        }
    };
});

// Đăng ký Authorization
builder.Services.AddAuthorization();

var app = builder.Build();

// Cấu hình HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

// Kích hoạt CORS cho phép ReactJS truy cập Backend
app.UseCors("AllowReactApp");

// Authentication phải đứng trước Authorization
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
