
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
[Authorize(Roles = "Admin,Employee")]
public class RegisterbooksController : ControllerBase
    {
        private readonly LibriMiniDbContext _context;

        public RegisterbooksController(LibriMiniDbContext context)
        {
            _context = context;
        }

        // GET: api/Registerbooks
        [HttpGet]
        public async Task<ActionResult<IEnumerable<RegisterbookDto>>> GetRegisterbooks()
        {
            var registerbooks = await _context.Registerbooks
                .Select(rb => new RegisterbookDto
                {
                    ReaderId = rb.ReaderId,
                    BookId = rb.BookId,
                    AmountBook = rb.AmountBook,
                    BorrowDate = rb.BorrowDate,
                    AppointDate = rb.AppointDate,
                    PayDate = rb.PayDate,
                    GiveBookBack = rb.GiveBookBack,
                    PayMoney = rb.PayMoney
                })
                .ToListAsync();

            return Ok(registerbooks);
        }

        // GET: api/Registerbooks/{readerId}/{bookId}
        [HttpGet("{readerId}/{bookId}")]
        public async Task<ActionResult<RegisterbookDto>> GetRegisterbook(
            string readerId,
            string bookId)
        {
            var registerbook = await _context.Registerbooks
                .Where(rb => rb.ReaderId == readerId && rb.BookId == bookId)
                .Select(rb => new RegisterbookDto
                {
                    ReaderId = rb.ReaderId,
                    BookId = rb.BookId,
                    AmountBook = rb.AmountBook,
                    BorrowDate = rb.BorrowDate,
                    AppointDate = rb.AppointDate,
                    PayDate = rb.PayDate,
                    GiveBookBack = rb.GiveBookBack,
                    PayMoney = rb.PayMoney
                })
                .FirstOrDefaultAsync();

            if (registerbook == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy phiếu mượn sách."
                });
            }

            return Ok(registerbook);
        }

        // POST: api/Registerbooks
        [HttpPost]
        public async Task<ActionResult<RegisterbookDto>> CreateRegisterbook(
            CreateRegisterbookDto dto)
        {
            var readerExists = await _context.Readers
                .AnyAsync(r => r.ReaderId == dto.ReaderId);

            if (!readerExists)
            {
                return BadRequest(new
                {
                    message = "Mã độc giả không tồn tại."
                });
            }

            var book = await _context.Books
                .FirstOrDefaultAsync(b => b.BookId == dto.BookId);

            if (book == null)
            {
                return BadRequest(new
                {
                    message = "Mã sách không tồn tại."
                });
            }

            if (dto.AmountBook <= 0)
            {
                return BadRequest(new
                {
                    message = "Số lượng mượn phải lớn hơn 0."
                });
            }

            if (dto.AppointDate < dto.BorrowDate)
            {
                return BadRequest(new
                {
                    message = "Ngày hẹn trả không được trước ngày mượn."
                });
            }

            if (dto.BorrowDate > DateOnly.FromDateTime(DateTime.Today))
            {
                return BadRequest(new
                {
                    message = "Ngày mượn không được ở tương lai."
                });
            }

            if (book.Amount < dto.AmountBook)
            {
                return BadRequest(new
                {
                    message = "Số lượng sách trong kho không đủ."
                });
            }

            var existingRegisterbook = await _context.Registerbooks
                .AnyAsync(rb =>
                    rb.ReaderId == dto.ReaderId &&
                    rb.BookId == dto.BookId);

            if (existingRegisterbook)
            {
                return Conflict(new
                {
                    message = "Độc giả đã có phiếu mượn đối với sách này. Do cấu trúc khóa hiện tại, không thể tạo thêm phiếu trùng."
                });
            }

            var registerbook = new Registerbook
            {
                ReaderId = dto.ReaderId,
                BookId = dto.BookId,
                AmountBook = dto.AmountBook,
                BorrowDate = dto.BorrowDate,
                AppointDate = dto.AppointDate,
                PayDate = null,
                GiveBookBack = "Chưa trả",
                PayMoney = 0
            };

            book.Amount -= dto.AmountBook;

            _context.Registerbooks.Add(registerbook);

            await _context.SaveChangesAsync();

            var result = new RegisterbookDto
            {
                ReaderId = registerbook.ReaderId,
                BookId = registerbook.BookId,
                AmountBook = registerbook.AmountBook,
                BorrowDate = registerbook.BorrowDate,
                AppointDate = registerbook.AppointDate,
                PayDate = registerbook.PayDate,
                GiveBookBack = registerbook.GiveBookBack,
                PayMoney = registerbook.PayMoney
            };

            return CreatedAtAction(
                nameof(GetRegisterbook),
                new
                {
                    readerId = registerbook.ReaderId,
                    bookId = registerbook.BookId
                },
                result);
        }

        // PUT: api/Registerbooks/{readerId}/{bookId}
        [HttpPut("{readerId}/{bookId}")]
        public async Task<IActionResult> UpdateRegisterbook(
            string readerId,
            string bookId,
            UpdateRegisterbookDto dto)
        {
            var registerbook = await _context.Registerbooks
                .FirstOrDefaultAsync(rb =>
                    rb.ReaderId == readerId &&
                    rb.BookId == bookId);

            if (registerbook == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy phiếu mượn sách."
                });
            }

            if (dto.AmountBook <= 0)
            {
                return BadRequest(new
                {
                    message = "Số lượng mượn phải lớn hơn 0."
                });
            }

            if (dto.AppointDate < dto.BorrowDate)
            {
                return BadRequest(new
                {
                    message = "Ngày hẹn trả không được trước ngày mượn."
                });
            }

            if (dto.PayDate.HasValue &&
                dto.PayDate.Value < dto.BorrowDate)
            {
                return BadRequest(new
                {
                    message = "Ngày trả không được trước ngày mượn."
                });
            }

            if (dto.PayMoney < 0)
            {
                return BadRequest(new
                {
                    message = "Tiền phạt không được âm."
                });
            }

            var book = await _context.Books
                .FirstOrDefaultAsync(b => b.BookId == bookId);

            if (book == null)
            {
                return BadRequest(new
                {
                    message = "Không tìm thấy sách."
                });
            }

            // Tính chênh lệch số lượng mượn để cập nhật tồn kho
            int difference = dto.AmountBook - registerbook.AmountBook;

            if (difference > 0 && book.Amount < difference)
            {
                return BadRequest(new
                {
                    message = "Số lượng sách trong kho không đủ để tăng số lượng mượn."
                });
            }

            if (registerbook.PayDate == null && dto.PayDate != null)
            {
                book.Amount += registerbook.AmountBook - dto.AmountBook;
            }
            else if (registerbook.PayDate != null && dto.PayDate == null)
            {
                book.Amount -= dto.AmountBook - registerbook.AmountBook;
            }
            else if (registerbook.PayDate == null && dto.PayDate == null)
            {
                book.Amount -= difference;
            }
            else if (registerbook.PayDate != null && dto.PayDate != null)
            {
                book.Amount += registerbook.AmountBook - dto.AmountBook;
            }

            registerbook.AmountBook = dto.AmountBook;
            registerbook.BorrowDate = dto.BorrowDate;
            registerbook.AppointDate = dto.AppointDate;
            registerbook.PayDate = dto.PayDate;
            registerbook.GiveBookBack = dto.GiveBookBack;
            registerbook.PayMoney = dto.PayMoney;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Registerbooks/{readerId}/{bookId}
        [HttpDelete("{readerId}/{bookId}")]
        public async Task<IActionResult> DeleteRegisterbook(
            string readerId,
            string bookId)
        {
            var registerbook = await _context.Registerbooks
                .FirstOrDefaultAsync(rb =>
                    rb.ReaderId == readerId &&
                    rb.BookId == bookId);

            if (registerbook == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy phiếu mượn sách."
                });
            }

            var book = await _context.Books
                .FirstOrDefaultAsync(b => b.BookId == bookId);

            if (book != null && registerbook.PayDate == null)
            {
                book.Amount += registerbook.AmountBook;
            }

            _context.Registerbooks.Remove(registerbook);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
