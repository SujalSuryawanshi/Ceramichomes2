from django.db import models
from multiselectfield import MultiSelectField
from Ceramic import settings
import uuid
from django.utils import timezone
from datetime import date
from django.urls import reverse
from django.core.exceptions import ValidationError
from ckeditor_uploader.fields import RichTextUploadingField

class Type(models.Model):
    name = models.CharField(max_length=100)
    def __str__(self):
        return self.name

class Area(models.Model):
    name = models.CharField(max_length=100)
    def __str__(self):
        return self.name

class Brands(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='brand_images/', blank=True, null=True)
    
    class Meta:
        verbose_name_plural = "Brands"
    
    def __str__(self):
        return self.name

class Category(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='category_images/', blank=True, null=True)
    
    class Meta:
        verbose_name_plural = "Categories"
        
    def __str__(self):
        return self.name
class Subcategory(models.Model):
    category = models.ForeignKey(Category, related_name='subcategories', on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to='subcategory_images/', blank=True, null=True)
    
    class Meta:
        verbose_name_plural = "Subcategories"
    
    def __str__(self):
        return f"{self.category.name} - {self.name}"


class Tile(models.Model):
    MATERIAL_CHOICES = [
        ('ceramic', 'Ceramic'),
        ('porcelain', 'Porcelain'),
        ('marble', 'Marble'),
        ('granite', 'Granite'),
        ('wood', 'Wood'),
        ('glass', 'Glass'),
        ('stone', 'Stone'),
        ('forever', 'Forever'),
    ]

    FINISH_CHOICES = [
        ('matte', 'Matte'),
        ('glossy', 'Glossy'),
        ('textured', 'Textured'),
        ('highglossy', 'High Glossy'),
        ('satin', 'Satin'),
        ('carving', 'Carving'),
        ('statuario', 'Statuario'),
        ('endless', 'Endless'),
        ('athangudi', 'Athangudi'),
    ]

    SUITABLE_FOR_CHOICES = [
        ('bathroom', 'Bathroom Tiles'),
        ('living_room', 'Living Room Tiles'),
        ('bedroom', 'Bedroom Tiles'),
        ('accent', 'Accent Tiles'),
        ('hospital', 'Hospital Tiles'),
        ('high_traffic', 'High Traffic Tiles'),
        ('bar', 'Bar/Restaurant'),
        ('commercial', 'Commercial/Office'),
        ('outdoor', 'Outdoor Area'),
    ]
    
    COLOR_CHOICES = [
        ('white', 'White'),
        ('black', 'Black'),
        ('gray', 'Gray'),
        ('beige', 'Beige'),
        ('brown', 'Brown'),
        ('blue', 'Blue'),
        ('green', 'Green'),
        ('red', 'Red'),
        ('yellow', 'Yellow'),
        ('cream', 'Cream'),
        ('ivory', 'Ivory'),
        ('taupe', 'Taupe'),
        ('charcoal', 'Charcoal'),
        ('multicolor', 'Multicolor'),
    ]
    
    DIMENSION_CHOICES = [
        ('12x18', '12x18 inches'),
        ('600x1200', '600x1200 mm'),
        ('300x450', '300x450 mm'),
    ]
    
    name = models.CharField(max_length=255)
    material = models.CharField(max_length=100, choices=MATERIAL_CHOICES, null=True, blank=True)
    finish = models.CharField(max_length=50, choices=FINISH_CHOICES, null=True, blank=True)
    category = models.ForeignKey(Subcategory, related_name='products', on_delete=models.CASCADE)
    design = models.CharField(max_length=100, null=True, blank=True)
    dimensions = models.CharField(max_length=50, choices=DIMENSION_CHOICES, null=True, blank=True)
    color = models.CharField(
        max_length=50, 
        choices=COLOR_CHOICES, 
        null=True, 
        blank=True,
        help_text="Primary color of the tile"
    )
    
    price_per_sqft = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    price_label = models.CharField(max_length=100, default='Offer Price Rs', help_text="Prefix for price display", null=True, blank=True)
    
    suitable_for = MultiSelectField(choices=SUITABLE_FOR_CHOICES, null=True, blank=True)
    
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='tiles/', blank=True, null=True)
    image2 = models.ImageField(upload_to='tiles/', blank=True, null=True)
    image3 = models.ImageField(upload_to='tiles/', blank=True, null=True)
    image4 = models.ImageField(upload_to='tiles/', blank=True, null=True)
    image5 = models.ImageField(upload_to='tiles/', blank=True, null=True)
    image6 = models.ImageField(upload_to='tiles/', blank=True, null=True)
    image7 = models.ImageField(upload_to='tiles/', blank=True, null=True)
    image8 = models.ImageField(upload_to='tiles/', blank=True, null=True)
    image9 = models.ImageField(upload_to='tiles/', blank=True, null=True)
    image10 = models.ImageField(upload_to='tiles/', blank=True, null=True)
    
    stock_quantity = models.IntegerField(default=0, null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} - {self.category.name}"

    def get_main_category(self):
        """Get the main category (parent of subcategory)"""
        return self.category.category
    
    def get_brand(self):
        """Get the brand through category"""
        return self.category.category.owner

class TileUsageArea(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name

class TileOfTheMonth(models.Model):
    tile = models.OneToOneField('Tile', on_delete=models.CASCADE, related_name='monthly_feature')
    catalogue = models.CharField(max_length=1000, blank=True, null=True)
    meta_title = models.CharField(max_length=255, help_text="SEO Meta Title", null=True, blank=True)
    meta_description = models.TextField(help_text="SEO Meta Description", null=True, blank=True)
    meta_tags = models.CharField(max_length=255, help_text="SEO Meta Keywords (comma-separated)", null=True, blank=True)
    
    featured_month = models.DateField(default=date.today, help_text="Month this tile is featured")
    is_active = models.BooleanField(default=True, help_text="Currently featured tile")
    
    story_title = models.CharField(max_length=200, help_text="Compelling story headline")
    story_description = models.TextField(help_text="The story behind this tile - why it's special")
    user_experience = models.TextField(help_text="How customers experience and use this tile")
    
    showcase_image_1 = models.ImageField(upload_to='tile_of_month/', help_text="Primary hero image")
    showcase_image_2 = models.ImageField(upload_to='tile_of_month/', blank=True, null=True, help_text="Lifestyle/application image")
    showcase_image_3 = models.ImageField(upload_to='tile_of_month/', blank=True, null=True, help_text="Detail/texture image")    
    
    view_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-featured_month']
        verbose_name = "Tile of the Month"
        verbose_name_plural = "Tiles of the Month"
    
    def __str__(self):
        return f"{self.story_title} - {self.featured_month.strftime('%B %Y')}"
    
    @classmethod
    def get_current_featured(cls):
        return cls.objects.filter(is_active=True).first()
    
    def increment_view_count(self):
        self.view_count += 1
        self.save(update_fields=['view_count'])
    
    def save(self, *args, **kwargs):
        if self.is_active:
            # Exclude current instance from the bulk update if it exists (i.e., has a pk)
            TileOfTheMonth.objects.filter(is_active=True).exclude(pk=self.pk).update(is_active=False)
        super().save(*args, **kwargs)


class Cart(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    session_key = models.CharField(max_length=40, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [['user', 'session_key']]

    def __str__(self):
        if self.user:
            return f"Cart for {self.user.email}"
        return f"Anonymous Cart {self.session_key}"

    def get_total(self):
        return sum(item.get_subtotal() for item in self.items.all())

    def get_total_items(self):
        return sum(item.quantity for item in self.items.all())

class CartItem(models.Model):
    cart = models.ForeignKey(Cart, related_name='items', on_delete=models.CASCADE)
    tile = models.ForeignKey(Tile, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [['cart', 'tile']]

    def __str__(self):
        return f"{self.quantity} x {self.tile.name}"

    def get_subtotal(self):
        return self.quantity * (self.tile.price_per_sqft or 0)

class PdfModel(models.Model):
    name = models.CharField(max_length=255)
    image = models.ImageField(upload_to='pdf_images/', blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    link = models.CharField(max_length=1000, blank=True, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name
    
    def get_absolute_url(self):
        return reverse('pdf_list')
    
    class Meta:
        ordering = ['-uploaded_at']


class BlogPost(models.Model):
    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    cover_image = models.ImageField(upload_to='cover_images/', blank=True, null=True)
    content = RichTextUploadingField()  # This supports rich text + images
    meta_title = models.CharField(max_length=255, help_text="SEO Meta Title", null=True, blank=True)
    meta_description = models.TextField(help_text="SEO Meta Description", null=True, blank=True)
    meta_tags = models.CharField(max_length=255, help_text="SEO Meta Keywords (comma-separated)", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title
