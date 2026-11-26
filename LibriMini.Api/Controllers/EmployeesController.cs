
using LibriMini.Api.Data;
using LibriMini.Api.DTOs;
using LibriMini.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LibriMini.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class EmployeesController : ControllerBase
{
    private readonly LibriMiniDbContext _context;

    public EmployeesController(LibriMiniDbContext context)
    {
        _context = context;
    }

    // GET: api/Employees
    [HttpGet]
    public async Task<ActionResult<IEnumerable<EmployeeDto>>> GetEmployees()
    {
        var employees = await _context.Employees
            .Select(e => new EmployeeDto
            {
                EmployeeId = e.EmployeeId,
                FullnameE = e.FullnameE,
                Gender = e.Gender,
                BirthdayE = e.BirthdayE,
                Address = e.Address,
                Phone = e.Phone,
                Email = e.Email
            })
            .ToListAsync();

        return Ok(employees);
    }

    // GET: api/Employees/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<EmployeeDto>> GetEmployee(string id)
    {
        var employee = await _context.Employees
            .Where(e => e.EmployeeId == id)
            .Select(e => new EmployeeDto
            {
                EmployeeId = e.EmployeeId,
                FullnameE = e.FullnameE,
                Gender = e.Gender,
                BirthdayE = e.BirthdayE,
                Address = e.Address,
                Phone = e.Phone,
                Email = e.Email
            })
            .FirstOrDefaultAsync();

        if (employee == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy nhân viên."
            });
        }

        return Ok(employee);
    }

    // POST: api/Employees
    [HttpPost]
    public async Task<ActionResult<EmployeeDto>> CreateEmployee(
        CreateEmployeeDto dto)
    {
        var existingEmployee = await _context.Employees
            .AnyAsync(e => e.EmployeeId == dto.EmployeeId);

        if (existingEmployee)
        {
            return Conflict(new
            {
                message = "Mã nhân viên đã tồn tại."
            });
        }

        var employee = new Employee
        {
            EmployeeId = dto.EmployeeId,
            FullnameE = dto.FullnameE,
            Gender = dto.Gender,
            BirthdayE = dto.BirthdayE,
            Address = dto.Address,
            Phone = dto.Phone,
            Email = dto.Email
        };

        _context.Employees.Add(employee);
        await _context.SaveChangesAsync();

        var result = new EmployeeDto
        {
            EmployeeId = employee.EmployeeId,
            FullnameE = employee.FullnameE,
            Gender = employee.Gender,
            BirthdayE = employee.BirthdayE,
            Address = employee.Address,
            Phone = employee.Phone,
            Email = employee.Email
        };

        return CreatedAtAction(
            nameof(GetEmployee),
            new { id = employee.EmployeeId },
            result
        );
    }

    // PUT: api/Employees/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateEmployee(
        string id,
        UpdateEmployeeDto dto)
    {
        var employee = await _context.Employees
            .FindAsync(id);

        if (employee == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy nhân viên."
            });
        }

        employee.FullnameE = dto.FullnameE;
        employee.Gender = dto.Gender;
        employee.BirthdayE = dto.BirthdayE;
        employee.Address = dto.Address;
        employee.Phone = dto.Phone;
        employee.Email = dto.Email;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/Employees/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteEmployee(string id)
    {
        var employee = await _context.Employees
            .Include(e => e.EmployeeAccount)
            .FirstOrDefaultAsync(e => e.EmployeeId == id);

        if (employee == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy nhân viên."
            });
        }

        if (employee.EmployeeAccount != null)
        {
            return BadRequest(new
            {
                message = "Không thể xóa nhân viên vì đang có tài khoản nhân viên liên kết. Vui lòng xử lý tài khoản trước."
            });
        }

        _context.Employees.Remove(employee);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
