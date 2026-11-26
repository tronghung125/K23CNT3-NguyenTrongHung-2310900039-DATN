using System;
using System.Collections.Generic;

namespace LibriMini.Api.Models;

public partial class Book
{
    public string BookId { get; set; } = null!;

    public string NameB { get; set; } = null!;

    public string Category { get; set; } = null!;

    public string Author { get; set; } = null!;

    public string Producer { get; set; } = null!;

    public decimal Price { get; set; }

    public int Amount { get; set; }

    public virtual ICollection<Registerbook> Registerbooks { get; set; } = new List<Registerbook>();
}
