from .models import Category, Tile, Cart, CartItem, TileOfTheMonth, PdfModel, Brands, Subcategory, BlogPost
from django.shortcuts import render, get_object_or_404, redirect
from django.views.generic import ListView, CreateView, DetailView
from django.http import JsonResponse, HttpResponse, Http404
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST
from django.views.decorators.cache import cache_page
from django.contrib import messages
from django.urls import reverse, reverse_lazy
from django.contrib.auth import authenticate, login
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from users.models import CustomUser
from .forms import CustomUserCreationForm
from django.core.paginator import Paginator
from django.db.models import Prefetch
import json
from django.contrib import messages
from django import forms
import os
import mimetypes
from datetime import date

from django.shortcuts import render
from django.views.decorators.cache import cache_page
from django.views.decorators.http import require_http_methods
from django.db.models import Q
from .models import Category, Subcategory, Tile, Brands

@cache_page(60 * 15)
def landing_page(request):
    """Main landing page with caching"""
    categories = Category.objects.prefetch_related('subcategories').all()    
    products = Tile.objects.select_related('category').all()
    featured_products = Tile.objects.select_related('category')[:4]
    partners = Brands.objects.all()
    brands = Brands.objects.prefetch_related(
        'category_set__subcategories'
    ).all()
    
    context = {
        'categories': categories,
        'products': products,
        'featured_products': featured_products,
        'partners': partners,
        'brands': brands,
    }
    
    return render(request, 'index.html', context)
def browse_tiles(request):
    """Browse and filter tiles by color, finish, and dimensions"""
    categories = Category.objects.prefetch_related('subcategories').all()

    # Hex map for colors
    COLOR_HEX_MAP = {
        'white': '#FFFFFF',
        'black': '#000000',
        'gray': '#808080',
        'beige': '#F5F5DC',
        'brown': '#8B4513',
        'blue': '#0000FF',
        'green': '#008000',
        'red': '#FF0000',
        'yellow': '#FFFF00',
        'cream': '#FFFDD0',
        'ivory': '#FFFFF0',
        'taupe': '#483C32',
        'charcoal': '#36454F',
        'multicolor': 'linear-gradient(45deg, red, yellow, green, blue, purple)',
    }

    # Get choice labels with hex values
    colors_with_labels = [
        {'value': v, 'label': l, 'hex': COLOR_HEX_MAP.get(v, '#CCCCCC')}
        for v, l in Tile.COLOR_CHOICES
    ]
    finishes_with_labels = [{'value': v, 'label': l} for v, l in Tile.FINISH_CHOICES]
    dimensions_with_labels = [{'value': v, 'label': l} for v, l in Tile.DIMENSION_CHOICES]

    # Handle filters
    selected_color = request.GET.get('color')
    selected_finish = request.GET.get('finish')
    selected_dimension = request.GET.get('dimension')

    selected_color = selected_color if selected_color and selected_color != "None" else None
    selected_finish = selected_finish if selected_finish and selected_finish != "None" else None
    selected_dimension = selected_dimension if selected_dimension and selected_dimension != "None" else None

    filters = {
        'color': selected_color,
        'finish': selected_finish,
        'dimensions': selected_dimension,
    }

    applied_filters = {k: v for k, v in filters.items() if v is not None}

    base_qs = Tile.objects.select_related('category').all()

    if applied_filters:
        filter_name, filter_value = next(iter(applied_filters.items()))
        filtered_tile = Tile.objects.filter(**{filter_name: filter_value}).select_related('category').first()

        if filtered_tile:
            base_qs = base_qs.filter(category=filtered_tile.category)
            if selected_color:
                base_qs = base_qs.filter(color=selected_color)
            if selected_finish:
                base_qs = base_qs.filter(finish=selected_finish)
            if selected_dimension:
                base_qs = base_qs.filter(dimensions=selected_dimension)
        else:
            base_qs = Tile.objects.none()

    tiles = base_qs

    context = {
        'tiles': tiles,
        'colors': colors_with_labels,
        'finishes': finishes_with_labels,
        'dimensions': dimensions_with_labels,
        'selected_color': selected_color,
        'selected_finish': selected_finish,
        'selected_dimension': selected_dimension,
        'active_filters_count': len(applied_filters),
        'categories': categories,
    }

    return render(request, 'browse_tiles.html', context)

def subcategory_detail(request, subcategory_id):
    # Use select_related to optimize the query
    subcategory = get_object_or_404(Subcategory.objects.select_related('category'), id=subcategory_id)
    categories = Category.objects.all()    
    partners = Brands.objects.all()
    
    # Optimize products query
    products = Tile.objects.filter(category=subcategory).select_related('category')
    
    brands = Brands.objects.prefetch_related(
        'category_set__subcategories'
    ).all()
    
    total_products = products.count()
    
    context = {
        'subcategory': subcategory,
        'products': products,
        'brands': brands,  # For navbar
        'total_products': total_products,
        'categories': categories,
        'partners': partners,
    }
    
    return render(request, 'subcategory_detail.html', context)


def product_detail(request, product_id):
    """
    Product detail view - Optimized
    """
    try:
        product = Tile.objects.select_related('category').get(id=product_id)
        related_products = Tile.objects.filter(
            category=product.category
        ).exclude(id=product.id).select_related('category')[:4]
        
        context = {
            'product': product,
            'related_products': related_products,
        }
        
        return render(request, 'product_detail.html', context)
    except Tile.DoesNotExist:
        return render(request, '404.html', status=404)


def contact_form(request):
    """
    Handle contact form submission
    """
    if request.method == 'POST':
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        timing = request.POST.get('timing')
        message = request.POST.get('message')
        
        # Here you can save the contact form data to a model or send an email
        # For now, we'll just add a success message
        
        messages.success(request, 'Thank you for your message! We will get back to you soon.')


def login_view(request):
    categories = Category.objects.prefetch_related('subcategories').all()    
    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            return redirect('home')
        else:
            messages.error(request, 'Invalid email or password.')
    else:
        form = AuthenticationForm()

    return render(request, 'registration/login.html', {'form': form, 'categories': categories})


def register_view(request):
    if request.method == 'POST':
        form = CustomUserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            messages.success(request, 'Account created successfully! Please log in.')
            return redirect('login')
        else:
            messages.error(request, 'Please correct the errors below.')
    else:
        form = CustomUserCreationForm()
    
    return render(request, 'registration/register.html', {'form': form})


def get_or_create_cart(request):
    """Helper function to get or create cart for user or session - Optimized"""
    if request.user.is_authenticated:
        cart, created = Cart.objects.get_or_create(
            user=request.user,
            defaults={'session_key': None}
        )
    else:
        if not request.session.session_key:
            request.session.create()
        cart, created = Cart.objects.get_or_create(
            session_key=request.session.session_key,
            user=None
        )
    return cart


def tile_detail(request, id):
    try:
        tile = Tile.objects.select_related('category').get(id=id)
        categories = Category.objects.all()
        
        # Get cart data for the current user/session
        cart = get_or_create_cart(request)
        cart_items = cart.items.select_related('tile').all()
        related_tiles = Tile.objects.filter(
                category=tile.category
            ).exclude(id=tile.id).select_related('category')[:4]
        context = {
            'tile': tile,
            'categories': categories,
            'cart_items': cart_items,
            'cart_total': cart.get_total(),
            'cart_count': cart.get_total_items(),
        }
        return render(request, 'tiles_detail.html', context)
    except Tile.DoesNotExist:
        return render(request, '404.html', status=404)


@require_POST
def add_to_cart(request, tile_id):
    tile = get_object_or_404(Tile, id=tile_id)
    cart = get_or_create_cart(request)
    
    quantity = int(request.POST.get('quantity', 1))
    
    # Check if item already exists in cart
    cart_item, created = CartItem.objects.get_or_create(
        cart=cart,
        tile=tile,
        defaults={'quantity': quantity}
    )
    
    if not created:
        cart_item.quantity += quantity
        cart_item.save(update_fields=['quantity'])  # Only update quantity field
        message = f"Updated {tile.name} quantity to {cart_item.quantity}"
    else:
        message = f"Added {tile.name} to cart"
    
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return JsonResponse({
            'success': True,
            'message': message,
            'cart_count': cart.get_total_items(),
            'cart_total': float(cart.get_total())
        })
    
    messages.success(request, message)
    return redirect('tile_detail', id=tile_id)


@require_POST
def remove_from_cart(request, item_id):
    cart = get_or_create_cart(request)
    cart_item = get_object_or_404(CartItem.objects.select_related('tile'), id=item_id, cart=cart)
    
    tile_name = cart_item.tile.name
    cart_item.delete()
    
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return JsonResponse({
            'success': True,
            'message': f"Removed {tile_name} from cart",
            'cart_count': cart.get_total_items(),
            'cart_total': float(cart.get_total())
        })
    
    messages.success(request, f"Removed {tile_name} from cart")
    return redirect(request.META.get('HTTP_REFERER', '/'))


@require_POST
def update_cart(request, item_id):
    cart = get_or_create_cart(request)
    cart_item = get_object_or_404(CartItem.objects.select_related('tile'), id=item_id, cart=cart)
    
    try:
        new_quantity = int(request.POST.get('quantity', 1))
        if new_quantity > 0:
            cart_item.quantity = new_quantity
            cart_item.save(update_fields=['quantity'])  # Only update quantity field
            message = f"Updated {cart_item.tile.name} quantity to {new_quantity}"
        else:
            tile_name = cart_item.tile.name
            cart_item.delete()
            message = f"Removed {tile_name} from cart"
    except ValueError:
        return JsonResponse({'success': False, 'message': 'Invalid quantity'})
    
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return JsonResponse({
            'success': True,
            'message': message,
            'cart_count': cart.get_total_items(),
            'cart_total': float(cart.get_total()),
            'item_subtotal': float(cart_item.get_subtotal()) if cart_item.pk else 0
        })
    
    messages.success(request, message)
    return redirect(request.META.get('HTTP_REFERER', '/'))


def cart_data(request):
    """API endpoint to get cart data - Optimized"""
    cart = get_or_create_cart(request)
    cart_items = []
    
    # Use select_related to reduce queries
    for item in cart.items.select_related('tile').all():
        cart_items.append({
            'id': item.id,
            'tile_id': item.tile.id,
            'tile_name': item.tile.name,
            'tile_image': item.tile.image.url if item.tile.image else None,
            'price_per_sqft': float(item.tile.price_per_sqft or 0),
            'quantity': item.quantity,
            'subtotal': float(item.get_subtotal())
        })
    
    return JsonResponse({
        'cart_items': cart_items,
        'cart_total': float(cart.get_total()),
        'cart_count': cart.get_total_items()
    })


def tile_of_the_month(request):
    """Display the current tile of the month - Optimized"""
    featured_tile = TileOfTheMonth.get_current_featured()
    categories = Category.objects.prefetch_related('subcategories').all()    
    
    
    if not featured_tile:    
        return render(request, 'tile_of_month.html', {
            'featured_tile': None,
            'message': 'No tile is currently featured. Check back soon!'
        })
    
    # Increment view count
    featured_tile.increment_view_count()
    
    # Get some related tiles from the same category - Optimized
    related_tiles = Tile.objects.filter(
        category=featured_tile.tile.category
    ).exclude(id=featured_tile.tile.id).select_related('category')[:4]

    
    context = {
        'featured_tile': featured_tile,
        'tile': featured_tile.tile,  # For easy access to tile properties
        'related_tiles': related_tiles,
        'current_month': featured_tile.featured_month,
        'categories': categories,
    }
    
    return render(request, 'tile_of_month.html', context)


def previous_tiles_of_month(request):
    """Show previous tiles of the month - Optimized"""
    previous_tiles = TileOfTheMonth.objects.filter(
        is_active=False
    ).select_related('tile')[:12]  # Show last 12 months
    
    context = {
        'previous_tiles': previous_tiles,
    }
    
    return render(request, 'previous_tiles.html', context)


def about_us(request):
    categories = Category.objects.prefetch_related('subcategories').all()    

    return render(request, 'social/about_us.html', {'categories': categories})


def pdf_list(request):
    """Display paginated list of PDFs"""
    pdfs = PdfModel.objects.all().order_by('-uploaded_at')
    categories = Category.objects.prefetch_related('subcategories').all()    
    
    # Pagination
    paginator = Paginator(pdfs, 10)  # Show 10 PDFs per page
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    
    context = {
        'pdfs': page_obj,
        'page_obj': page_obj,
        'is_paginated': page_obj.has_other_pages(),
        'categories': categories,
    }
    return render(request, 'pdf/pdf_list.html', context)


def blog_list(request):
    posts = BlogPost.objects.all()
    categories = Category.objects.prefetch_related('subcategories').all()    

    return render(request, 'blog/blog_list.html', {'posts': posts, 'categories': categories})



def blog_detail(request, slug):
    post = get_object_or_404(BlogPost, slug=slug)
    categories = Category.objects.prefetch_related('subcategories').all()    
    # Show 3 past posts to this
    past_posts = BlogPost.objects.filter(created_at__lt=post.created_at).order_by('-created_at')[:3]
    return render(request, 'blog/blog_detail.html', {'post': post, 'categories': categories, 'past_posts': past_posts})



def contact_us(request):
    categories = Category.objects.prefetch_related('subcategories').all()    

    return render(request, 'more/contact_us.html', {'categories': categories})
