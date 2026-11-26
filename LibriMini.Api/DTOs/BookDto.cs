
using System.ComponentModel.DataAnnotations;

namespace LibriMini.Api.DTOs;

public class BookDto
{
    public string BookId { get; set; } = string.Empty;

    public string NameB { get; set; } = string.Empty;

    public string Category { get; set; } = string.Empty;

    public string Author { get; set; } = string.Empty;

    public string Producer { get; set; } = string.Empty;

    public decimal Price { get; set; }

    public int Amount { get; set; }
}

public class CreateBookDto
{
    [Required(ErrorMessage = "Mã sách không được để trống.")]
    [StringLength(20, ErrorMessage = "Mã sách không được vượt quá 20 ký tự.")]
    public string BookId { get; set; } = string.Empty;

    [Required(ErrorMessage = "Tên sách không được để trống.")]
    [StringLength(200, ErrorMessage = "Tên sách không được vượt quá 200 ký tự.")]
    public string NameB { get; set; } = string.Empty;

    [Required(ErrorMessage = "Thể loại không được để trống.")]
    [StringLength(100, ErrorMessage = "Thể loại không được vượt quá 100 ký tự.")]
    public string Category { get; set; } = string.Empty;

    [Required(ErrorMessage = "Tác giả không được để trống.")]
    [StringLength(100, ErrorMessage = "Tên tác giả không được vượt quá 100 ký tự.")]
    public string Author { get; set; } = string.Empty;

    [Required(ErrorMessage = "Nhà sản xuất không được để trống.")]
    [StringLength(150, ErrorMessage = "Tên nhà sản xuất không được vượt quá 150 ký tự.")]
    public string Producer { get; set; } = string.Empty;

    [Range(0, double.MaxValue, ErrorMessage = "Giá sách phải lớn hơn hoặc bằng 0.")]
    public decimal Price { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Số lượng sách phải lớn hơn hoặc bằng 0.")]
    public int Amount { get; set; }
}

public class UpdateBookDto
{
    [Required(ErrorMessage = "Tên sách không được để trống.")]
    [StringLength(200, ErrorMessage = "Tên sách không được vượt quá 200 ký tự.")]
    public string NameB { get; set; } = string.Empty;

    [Required(ErrorMessage = "Thể loại không được để trống.")]
    [StringLength(100, ErrorMessage = "Thể loại không được vượt quá 100 ký tự.")]
    public string Category { get; set; } = string.Empty;

    [Required(ErrorMessage = "Tác giả không được để trống.")]
    [StringLength(100, ErrorMessage = "Tên tác giả không được vượt quá 100 ký tự.")]
    public string Author { get; set; } = string.Empty;

    [Required(ErrorMessage = "Nhà sản xuất không được để trống.")]
    [StringLength(150, ErrorMessage = "Tên nhà sản xuất không được vượt quá 150 ký tự.")]
    public string Producer { get; set; } = string.Empty;

    [Range(0, double.MaxValue, ErrorMessage = "Giá sách phải lớn hơn hoặc bằng 0.")]
    public decimal Price { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Số lượng sách phải lớn hơn hoặc bằng 0.")]
    public int Amount { get; set; }
}