using System;
using System.Collections.Generic;

namespace LibriMini.Api.Models;

public partial class Registercard
{
    public string ReaderId { get; set; } = null!;

    public string PassWord { get; set; } = null!;

    public string StatusCard { get; set; } = null!;

    public virtual Reader Reader { get; set; } = null!;
}
