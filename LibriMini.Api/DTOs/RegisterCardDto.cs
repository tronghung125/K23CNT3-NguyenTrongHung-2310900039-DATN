
using System.ComponentModel.DataAnnotations;

namespace LibriMini.Api.DTOs;

// DTO trả về thông tin thẻ độc giả
public class RegisterCardDto
{
    public string ReaderId { get; set; } = string.Empty;
    public string StatusCard { get; set; } = string.Empty;
}

// DTO nhận dữ liệu khi tạo thẻ
public class CreateRegisterCardDto
{
    [Required(ErrorMessage = "Mã độc giả không được để trống.")]
    [StringLength(20, ErrorMessage = "Mã độc giả không được vượt quá 20 ký tự.")]
    public string ReaderId { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mật khẩu thẻ không được để trống.")]
    [StringLength(255, MinimumLength = 6, ErrorMessage = "Mật khẩu phải từ 6 đến 255 ký tự.")]
    public string PassWord { get; set; } = string.Empty;

    [Required(ErrorMessage = "Trạng thái thẻ không được để trống.")]
    [RegularExpression("^(Hoạt động|Khóa|Hết hạn)$", ErrorMessage = "Trạng thái thẻ chỉ được là Hoạt động, Khóa hoặc Hết hạn.")]
    public string StatusCard { get; set; } = "Hoạt động";
}

// DTO nhận dữ liệu khi cập nhật thẻ
public class UpdateRegisterCardDto
{
    [Required(ErrorMessage = "Trạng thái thẻ không được để trống.")]
    [RegularExpression("^(Hoạt động|Khóa|Hết hạn)$", ErrorMessage = "Trạng thái thẻ chỉ được là Hoạt động, Khóa hoặc Hết hạn.")]
    public string StatusCard { get; set; } = string.Empty;

    [StringLength(255, MinimumLength = 6, ErrorMessage = "Mật khẩu mới phải từ 6 đến 255 ký tự.")]
    public string? PassWord { get; set; }
}
