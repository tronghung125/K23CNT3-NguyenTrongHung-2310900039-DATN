using System;
using System.Collections.Generic;

namespace LibriMini.Api.Models;

public partial class Reader
{
    public string ReaderId { get; set; } = null!;

    public string Fullnames { get; set; } = null!;

    public string Gender { get; set; } = null!;

    public DateOnly BirthdayR { get; set; }

    public string? Address { get; set; }

    public string? Phone { get; set; }

    public string? Email { get; set; }

    public virtual ICollection<Registerbook> Registerbooks { get; set; } = new List<Registerbook>();

    public virtual Registercard? Registercard { get; set; }
}
