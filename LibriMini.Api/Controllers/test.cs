
using LibriMini.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LibriMini.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TestConnectionController : ControllerBase
    {
        private readonly LibriMiniDbContext _context;

        public TestConnectionController(LibriMiniDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> TestConnection()
        {
            try
            {
                bool connected = await _context.Database.CanConnectAsync();

                if (connected)
                {
                    return Ok(new
                    {
                        success = true,
                        message = "Kết nối SQL Server và database LibriMiniDb thành công!"
                    });
                }

                return StatusCode(500, new
                {
                    success = false,
                    message = "Không thể kết nối database LibriMiniDb."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}
