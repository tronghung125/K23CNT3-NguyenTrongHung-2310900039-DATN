
using LibriMini.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LibriMini.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,Employee")]
    public class DashboardController : ControllerBase
    {
        private readonly LibriMiniDbContext _context;

        public DashboardController(LibriMiniDbContext context)
        {
            _context = context;
        }

        // GET: api/Dashboard
        [HttpGet]
        public async Task<IActionResult> GetDashboard()
        {
            var totalBooks = await _context.Books.CountAsync();

            var totalReaders = await _context.Readers.CountAsync();

            var totalEmployees = await _context.Employees.CountAsync();

            var totalBorrowRecords = await _context.Registerbooks.CountAsync();

            var dashboard = new
            {
                TotalBooks = totalBooks,
                TotalReaders = totalReaders,
                TotalEmployees = totalEmployees,
                TotalBorrowRecords = totalBorrowRecords
            };

            return Ok(dashboard);
        }
    }
}
