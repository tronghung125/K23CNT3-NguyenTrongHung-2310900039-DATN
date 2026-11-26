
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
    public class BooksController : ControllerBase
    {
        private readonly LibriMiniDbContext _context;

        public BooksController(LibriMiniDbContext context)
        {
            _context = context;
        }

        // GET: api/Books
        // Lấy danh sách tất cả sách
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BookDto>>> GetBooks()
        {
            var books = await _context.Books
                .AsNoTracking()
                .Select(book => new BookDto
                {
                    BookId = book.BookId,
                    NameB = book.NameB,
                    Category = book.Category,
                    Author = book.Author,
                    Producer = book.Producer,
                    Price = book.Price,
                    Amount = book.Amount
                })
                .ToListAsync();

            return Ok(books);
        }

        // GET: api/Books/{id}
        // Lấy thông tin một cuốn sách theo mã
        [HttpGet("{id}")]
        public async Task<ActionResult<BookDto>> GetBook(string id)
        {
            var book = await _context.Books
                .AsNoTracking()
                .Where(b => b.BookId == id)
                .Select(b => new BookDto
                {
                    BookId = b.BookId,
                    NameB = b.NameB,
                    Category = b.Category,
                    Author = b.Author,
                    Producer = b.Producer,
                    Price = b.Price,
                    Amount = b.Amount
                })
                .FirstOrDefaultAsync();

            if (book == null)
            {
                return NotFound(new
                {
                    message = $"Không tìm thấy sách có mã {id}."
                });
            }

            return Ok(book);
        }

        // POST: api/Books
        // Thêm sách mới
        [HttpPost]
        public async Task<ActionResult<BookDto>> CreateBook(CreateBookDto dto)
        {
            var existingBook = await _context.Books
                .AnyAsync(b => b.BookId == dto.BookId);

            if (existingBook)
            {
                return Conflict(new
                {
                    message = $"Mã sách {dto.BookId} đã tồn tại."
                });
            }

            var book = new Book
            {
                BookId = dto.BookId,
                NameB = dto.NameB,
                Category = dto.Category,
                Author = dto.Author,
                Producer = dto.Producer,
                Price = dto.Price,
                Amount = dto.Amount
            };

            _context.Books.Add(book);
            await _context.SaveChangesAsync();

            var result = new BookDto
            {
                BookId = book.BookId,
                NameB = book.NameB,
                Category = book.Category,
                Author = book.Author,
                Producer = book.Producer,
                Price = book.Price,
                Amount = book.Amount
            };

            return CreatedAtAction(
                nameof(GetBook),
                new { id = book.BookId },
                result
            );
        }

        // PUT: api/Books/{id}
        // Cập nhật thông tin sách
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateBook(
            string id,
            UpdateBookDto dto)
        {
            var book = await _context.Books
                .FirstOrDefaultAsync(b => b.BookId == id);

            if (book == null)
            {
                return NotFound(new
                {
                    message = $"Không tìm thấy sách có mã {id}."
                });
            }

            book.NameB = dto.NameB;
            book.Category = dto.Category;
            book.Author = dto.Author;
            book.Producer = dto.Producer;
            book.Price = dto.Price;
            book.Amount = dto.Amount;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Cập nhật thông tin sách thành công."
            });
        }

        // DELETE: api/Books/{id}
        // Xóa sách theo mã
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBook(string id)
        {
            var book = await _context.Books
                .FirstOrDefaultAsync(b => b.BookId == id);

            if (book == null)
            {
                return NotFound(new
                {
                    message = $"Không tìm thấy sách có mã {id}."
                });
            }

            bool hasBorrowRecords = await _context.Registerbooks
                .AnyAsync(rb => rb.BookId == id);

            if (hasBorrowRecords)
            {
                return Conflict(new
                {
                    message = "Không thể xóa sách vì đang có dữ liệu mượn sách liên quan."
                });
            }

            _context.Books.Remove(book);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Xóa sách thành công."
            });
        }
    }
}