
using System.ComponentModel.DataAnnotations;

namespace LibriMini.Api.DTOs;

// DTO trả về thông tin độc giả
public class ReaderDto
{
    public string ReaderId { get; set; } = string.Empty;

    public string Fullnames { get; set; } = string.Empty;

    public string Gender { get; set; } = string.Empty;

    public DateOnly BirthdayR { get; set; }

    public string? Address { get; set; }

    public string? Phone { get; set; }

    public string? Email { get; set; }
}

// DTO nhận dữ liệu khi thêm độc giả
public class CreateReaderDto
{
    [Required(ErrorMessage = "Mã độc giả không được để trống.")]
    [StringLength(20, ErrorMessage = "Mã độc giả không được vượt quá 20 ký tự.")]
    public string ReaderId { get; set; } = string.Empty;

    [Required(ErrorMessage = "Họ tên độc giả không được để trống.")]
    [StringLength(100, ErrorMessage = "Họ tên không được vượt quá 100 ký tự.")]
    public string Fullnames { get; set; } = string.Empty;

    [Required(ErrorMessage = "Giới tính không được để trống.")]
    [RegularExpression("^(Nam|Nữ|Khác)$", ErrorMessage = "Giới tính chỉ được là Nam, Nữ hoặc Khác.")]
    public string Gender { get; set; } = string.Empty;

    public DateOnly BirthdayR { get; set; }

    [StringLength(255, ErrorMessage = "Địa chỉ không được vượt quá 255 ký tự.")]
    public string? Address { get; set; }

    [StringLength(15, ErrorMessage = "Số điện thoại không được vượt quá 15 ký tự.")]
    public string? Phone { get; set; }

    [EmailAddress(ErrorMessage = "Địa chỉ email không hợp lệ.")]
    [StringLength(100, ErrorMessage = "Email không được vượt quá 100 ký tự.")]
    public string? Email { get; set; }
}

// DTO nhận dữ liệu khi cập nhật độc giả
public class UpdateReaderDto
{
    [Required(ErrorMessage = "Họ tên độc giả không được để trống.")]
    [StringLength(100, ErrorMessage = "Họ tên không được vượt quá 100 ký tự.")]
    public string Fullnames { get; set; } = string.Empty;

    [Required(ErrorMessage = "Giới tính không được để trống.")]
    [RegularExpression("^(Nam|Nữ|Khác)$", ErrorMessage = "Giới tính chỉ được là Nam, Nữ hoặc Khác.")]
    public string Gender { get; set; } = string.Empty;

    public DateOnly BirthdayR { get; set; }

    [StringLength(255, ErrorMessage = "Địa chỉ không được vượt quá 255 ký tự.")]
    public string? Address { get; set; }

    [StringLength(15, ErrorMessage = "Số điện thoại không được vượt quá 15 ký tự.")]
    public string? Phone { get; set; }

    [EmailAddress(ErrorMessage = "Địa chỉ email không hợp lệ.")]
    [StringLength(100, ErrorMessage = "Email không được vượt quá 100 ký tự.")]
    public string? Email { get; set; }
}
