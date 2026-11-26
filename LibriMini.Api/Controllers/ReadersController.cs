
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
public class ReadersController : ControllerBase
    {
        private readonly LibriMiniDbContext _context;

        public ReadersController(LibriMiniDbContext context)
        {
            _context = context;
        }

        // GET: api/Readers
        // Lấy danh sách độc giả
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ReaderDto>>> GetReaders()
        {
            var readers = await _context.Readers
                .AsNoTracking()
                .Select(reader => new ReaderDto
                {
                    ReaderId = reader.ReaderId,
                    Fullnames = reader.Fullnames,
                    Gender = reader.Gender,
                    BirthdayR = reader.BirthdayR,
                    Address = reader.Address,
                    Phone = reader.Phone,
                    Email = reader.Email
                })
                .ToListAsync();

            return Ok(readers);
        }

        // GET: api/Readers/{id}
        // Xem chi tiết độc giả
        [HttpGet("{id}")]
        public async Task<ActionResult<ReaderDto>> GetReader(string id)
        {
            var reader = await _context.Readers
                .AsNoTracking()
                .Where(r => r.ReaderId == id)
                .Select(r => new ReaderDto
                {
                    ReaderId = r.ReaderId,
                    Fullnames = r.Fullnames,
                    Gender = r.Gender,
                    BirthdayR = r.BirthdayR,
                    Address = r.Address,
                    Phone = r.Phone,
                    Email = r.Email
                })
                .FirstOrDefaultAsync();

            if (reader == null)
            {
                return NotFound(new
                {
                    message = $"Không tìm thấy độc giả có mã {id}."
                });
            }

            return Ok(reader);
        }

        // POST: api/Readers
        // Thêm độc giả mới
        [HttpPost]
        public async Task<ActionResult<ReaderDto>> CreateReader(CreateReaderDto dto)
        {
            var existingReader = await _context.Readers
                .AnyAsync(r => r.ReaderId == dto.ReaderId);

            if (existingReader)
            {
                return Conflict(new
                {
                    message = $"Mã độc giả {dto.ReaderId} đã tồn tại."
                });
            }

            var reader = new Reader
            {
                ReaderId = dto.ReaderId,
                Fullnames = dto.Fullnames,
                Gender = dto.Gender,
                BirthdayR = dto.BirthdayR,
                Address = dto.Address,
                Phone = dto.Phone,
                Email = dto.Email
            };

            _context.Readers.Add(reader);
            await _context.SaveChangesAsync();

            var result = new ReaderDto
            {
                ReaderId = reader.ReaderId,
                Fullnames = reader.Fullnames,
                Gender = reader.Gender,
                BirthdayR = reader.BirthdayR,
                Address = reader.Address,
                Phone = reader.Phone,
                Email = reader.Email
            };

            return CreatedAtAction(
                nameof(GetReader),
                new { id = reader.ReaderId },
                result
            );
        }

        // PUT: api/Readers/{id}
        // Cập nhật thông tin độc giả
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateReader(
            string id,
            UpdateReaderDto dto)
        {
            var reader = await _context.Readers
                .FirstOrDefaultAsync(r => r.ReaderId == id);

            if (reader == null)
            {
                return NotFound(new
                {
                    message = $"Không tìm thấy độc giả có mã {id}."
                });
            }

            reader.Fullnames = dto.Fullnames;
            reader.Gender = dto.Gender;
            reader.BirthdayR = dto.BirthdayR;
            reader.Address = dto.Address;
            reader.Phone = dto.Phone;
            reader.Email = dto.Email;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Cập nhật thông tin độc giả thành công."
            });
        }

        // DELETE: api/Readers/{id}
        // Xóa độc giả
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReader(string id)
        {
            var reader = await _context.Readers
                .FirstOrDefaultAsync(r => r.ReaderId == id);

            if (reader == null)
            {
                return NotFound(new
                {
                    message = $"Không tìm thấy độc giả có mã {id}."
                });
            }

            bool hasBorrowRecords = await _context.Registerbooks
                .AnyAsync(rb => rb.ReaderId == id);

            if (hasBorrowRecords)
            {
                return Conflict(new
                {
                    message = "Không thể xóa độc giả vì đang có dữ liệu mượn sách liên quan."
                });
            }

            bool hasRegisterCard = await _context.Registercards
                .AnyAsync(rc => rc.ReaderId == id);

            if (hasRegisterCard)
            {
                return Conflict(new
                {
                    message = "Không thể xóa độc giả vì vẫn còn thẻ độc giả liên quan. Vui lòng xử lý thẻ trước."
                });
            }

            _context.Readers.Remove(reader);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Xóa độc giả thành công."
            });
        }
    }
}
