
using LibriMini.Api.Data;
using LibriMini.Api.DTOs;
using LibriMini.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;

namespace LibriMini.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class EmployeeAccountsController : ControllerBase
{
    private readonly LibriMiniDbContext _context;
    private readonly PasswordHasher<string> _passwordHasher = new();

    public EmployeeAccountsController(LibriMiniDbContext context)
    {
        _context = context;
    }

    // GET: api/EmployeeAccounts
    [HttpGet]
    public async Task<ActionResult<IEnumerable<EmployeeAccountDto>>> GetEmployeeAccounts()
    {
        var accounts = await _context.EmployeeAccounts
            .AsNoTracking()
            .Select(a => new EmployeeAccountDto
            {
                EmployeeId = a.EmployeeId,
                StatusAcount = a.StatusAcount
            })
            .ToListAsync();

        return Ok(accounts);
    }

    // GET: api/EmployeeAccounts/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<EmployeeAccountDto>> GetEmployeeAccount(string id)
    {
        var account = await _context.EmployeeAccounts
            .AsNoTracking()
            .Where(a => a.EmployeeId == id)
            .Select(a => new EmployeeAccountDto
            {
                EmployeeId = a.EmployeeId,
                StatusAcount = a.StatusAcount
            })
            .FirstOrDefaultAsync();

        if (account == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy tài khoản nhân viên."
            });
        }

        return Ok(account);
    }

    // POST: api/EmployeeAccounts
    [HttpPost]
    public async Task<ActionResult<EmployeeAccountDto>> CreateEmployeeAccount(
        CreateEmployeeAccountDto dto)
    {
        var employee = await _context.Employees
            .FirstOrDefaultAsync(e => e.EmployeeId == dto.EmployeeId);

        if (employee == null)
        {
            return BadRequest(new
            {
                message = "Nhân viên không tồn tại."
            });
        }

        var existingAccount = await _context.EmployeeAccounts
            .AnyAsync(a => a.EmployeeId == dto.EmployeeId);

        if (existingAccount)
        {
            return Conflict(new
            {
                message = "Nhân viên này đã có tài khoản."
            });
        }

        var account = new EmployeeAccount
        {
            EmployeeId = dto.EmployeeId,
            PassWordEm = _passwordHasher.HashPassword(
                dto.EmployeeId,
                dto.PassWordEm
            ),
            StatusAcount = dto.StatusAcount
        };

        _context.EmployeeAccounts.Add(account);
        await _context.SaveChangesAsync();

        var result = new EmployeeAccountDto
        {
            EmployeeId = account.EmployeeId,
            StatusAcount = account.StatusAcount
        };

        return CreatedAtAction(
            nameof(GetEmployeeAccount),
            new { id = account.EmployeeId },
            result
        );
    }

    // PUT: api/EmployeeAccounts/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateEmployeeAccount(
        string id,
        UpdateEmployeeAccountDto dto)
    {
        var account = await _context.EmployeeAccounts
            .FirstOrDefaultAsync(a => a.EmployeeId == id);

        if (account == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy tài khoản nhân viên."
            });
        }

        account.StatusAcount = dto.StatusAcount;

        if (!string.IsNullOrWhiteSpace(dto.PassWordEm))
        {
            account.PassWordEm = _passwordHasher.HashPassword(
                account.EmployeeId,
                dto.PassWordEm
            );
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/EmployeeAccounts/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteEmployeeAccount(string id)
    {
        var account = await _context.EmployeeAccounts
            .FirstOrDefaultAsync(a => a.EmployeeId == id);

        if (account == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy tài khoản nhân viên."
            });
        }

        _context.EmployeeAccounts.Remove(account);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
