
using LibriMini.Api.Data;
using LibriMini.Api.DTOs;
using LibriMini.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LibriMini.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin,Employee")]
public class RegisterCardsController : ControllerBase
{
    private readonly LibriMiniDbContext _context;

    public RegisterCardsController(LibriMiniDbContext context)
    {
        _context = context;
    }

    // GET: api/RegisterCards
    [HttpGet]
    public async Task<ActionResult<IEnumerable<RegisterCardDto>>> GetRegisterCards()
    {
        var cards = await _context.Registercards
            .Select(c => new RegisterCardDto
            {
                ReaderId = c.ReaderId,
                StatusCard = c.StatusCard
            })
            .ToListAsync();

        return Ok(cards);
    }

    // GET: api/RegisterCards/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<RegisterCardDto>> GetRegisterCard(string id)
    {
        var card = await _context.Registercards
            .Where(c => c.ReaderId == id)
            .Select(c => new RegisterCardDto
            {
                ReaderId = c.ReaderId,
                StatusCard = c.StatusCard
            })
            .FirstOrDefaultAsync();

        if (card == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy thẻ độc giả."
            });
        }

        return Ok(card);
    }

    // POST: api/RegisterCards
    [HttpPost]
    public async Task<ActionResult<RegisterCardDto>> CreateRegisterCard(
        CreateRegisterCardDto dto)
    {
        var reader = await _context.Readers
            .FirstOrDefaultAsync(r => r.ReaderId == dto.ReaderId);

        if (reader == null)
        {
            return BadRequest(new
            {
                message = "Độc giả không tồn tại."
            });
        }

        var existingCard = await _context.Registercards
            .AnyAsync(c => c.ReaderId == dto.ReaderId);

        if (existingCard)
        {
            return Conflict(new
            {
                message = "Độc giả này đã có thẻ."
            });
        }

        var card = new Registercard
        {
            ReaderId = dto.ReaderId,
            PassWord = dto.PassWord,
            StatusCard = dto.StatusCard
        };

        _context.Registercards.Add(card);
        await _context.SaveChangesAsync();

        var result = new RegisterCardDto
        {
            ReaderId = card.ReaderId,
            StatusCard = card.StatusCard
        };

        return CreatedAtAction(
            nameof(GetRegisterCard),
            new { id = card.ReaderId },
            result
        );
    }

    // PUT: api/RegisterCards/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateRegisterCard(
        string id,
        UpdateRegisterCardDto dto)
    {
        var card = await _context.Registercards
            .FirstOrDefaultAsync(c => c.ReaderId == id);

        if (card == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy thẻ độc giả."
            });
        }

        card.StatusCard = dto.StatusCard;

        // Chỉ cập nhật mật khẩu nếu người dùng cung cấp mật khẩu mới
        if (!string.IsNullOrWhiteSpace(dto.PassWord))
        {
            card.PassWord = dto.PassWord;
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/RegisterCards/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteRegisterCard(string id)
    {
        var card = await _context.Registercards
            .FirstOrDefaultAsync(c => c.ReaderId == id);

        if (card == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy thẻ độc giả."
            });
        }

        _context.Registercards.Remove(card);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}

