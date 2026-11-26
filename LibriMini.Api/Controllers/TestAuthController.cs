
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LibriMini.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class TestAuthController : ControllerBase
    {
        // GET: api/TestAuth
        [HttpGet]
        public IActionResult Get()
        {
            var accountId = User.FindFirst(
                ClaimTypes.NameIdentifier)?.Value;

            var role = User.FindFirst(
                ClaimTypes.Role)?.Value;

            return Ok(new
            {
                message = "Xác thực JWT thành công.",
                accountId = accountId,
                role = role
            });
        }

        // GET: api/TestAuth/admin
        [HttpGet("admin")]
        [Authorize(Roles = "Admin")]
        public IActionResult AdminOnly()
        {
            return Ok(new
            {
                message = "Bạn có quyền truy cập chức năng Admin."
            });
        }

        // GET: api/TestAuth/employee
        [HttpGet("employee")]
        [Authorize(Roles = "Employee")]
        public IActionResult EmployeeOnly()
        {
            return Ok(new
            {
                message = "Bạn có quyền truy cập chức năng Employee."
            });
        }
    }
}
