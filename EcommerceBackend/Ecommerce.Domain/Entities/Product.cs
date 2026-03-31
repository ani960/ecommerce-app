using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Domain.Entities;

public class Product
{
    public Guid Id { get; set; }

    [Required]
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    [Range(0, 1000000)]
    public decimal Price { get; set; }

    public int Stock { get; set; }

    // 🔥 NEW FIELD (VERY IMPORTANT)
    public string ImageUrl { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}