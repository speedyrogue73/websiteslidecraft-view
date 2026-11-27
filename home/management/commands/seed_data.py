import os
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from home.models import Post, FAQ, PortfolioItem
from shop.models import Category, ShopTemplate


class Command(BaseCommand):
    help = 'Seed initial superuser (if missing), Categories, ShopTemplates, Posts, PortfolioItems, and FAQs.'

    def handle(self, *args, **options):
        User = get_user_model()
        author = User.objects.filter(is_superuser=True).first()
        if not author:
            username = os.environ.get('DJANGO_SUPERUSER_USERNAME', 'author')
            password = os.environ.get('DJANGO_SUPERUSER_PASSWORD', 'Amirali@2882@Slidcraft.com')
            email = os.environ.get('DJANGO_SUPERUSER_EMAIL', 'info@slidecraft.ir')
            author = User.objects.create_superuser(username=username, email=email, password=password)
            self.stdout.write(f'Created superuser: {username}')

        # 1. Categories
        cats = [
            ('Academic', 'دانشگاهی و دفاع', 1),
            ('business', 'بیزنسی و شرکتی', 2),
            ('educational', 'آموزشی و کارگاه', 3),
            ('infographic', 'اینفوگرافیک و نمودار', 4),
        ]
        cat_map = {}
        for slug, name, order in cats:
            obj, _ = Category.objects.get_or_create(slug=slug, defaults={'name': name, 'order': order})
            cat_map[slug] = obj

        # 2. Shop Templates
        templates = [
            dict(title="قالب پاورپوینت دفاع پایان‌نامه تخصصی (تز دک)", category="Academic", slides=28, price=180000, discount_price=129000, static_cover="/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp", description="طراحی مدرن و علمی ویژه جلسات دفاع ارشد و دکتری با انیمیشن‌های موکاپ و اینفوگرافیک پیشرفته.", features="انیمیشن سفارشی\nفونت‌های استاندارد فارسی\nجدول و چارت داده‌محور", rating=4.9, sales=42),
            dict(title="قالب پچ‌دک شرکتی و جذب سرمایه استارتاپ", category="business", slides=22, price=220000, discount_price=159000, static_cover="/static/images/slogan.webp", description="مناسب ارائه به سرمایه‌گذاران، معرفی مدل درآمدی، بوم کسب‌وکار و چشم‌انداز استارتاپ.", features="بوم مدل کسب‌وکار\nنمودار تحلیل بازار\nطراحی مینیمال تاریک", rating=4.8, sales=38),
            dict(title="قالب آموزشی و وبینار استادکار", category="educational", slides=18, price=150000, discount_price=99000, static_cover="/static/images/1b428b08-44c3-4f1b-8de2-bc39fef2bf70.webp", description="ویژه مدرسین آنلاین، ورکشاپ‌ها و دوره‌های آموزشی با اسلایدهای تمرین و کوییز.", features="اسلاید سوال و پاسخ\nآیکون‌های آموزشی vectorized\nرنگ‌بندی پرانرژی", rating=4.7, sales=29),
            dict(title="پک جامع اینفوگرافیک و دیاگرام 3D پاورپوینت", category="infographic", slides=35, price=250000, discount_price=189000, static_cover="/static/images/8daa6a56-8dac-4862-a1c0-94170b2d002a.webp", description="بیش از ۳۵ اسلاید شامل تایم‌لاین، چارت مقایسه‌ای، قیف فروش و نمودارهای درختی.", features="۱۰۰٪ وکتور قابل ویرایش\nتنوع پالت رنگی\nموشن گرافیک آماده", rating=5.0, sales=65),
            dict(title="قالب سمینار پژوهشی و مقاله ISI", category="Academic", slides=20, price=140000, discount_price=89000, static_cover="/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp", description="ساختار استاندارد مقالات کنفرانسی و سمینارهای تخصصی با جدول‌های علمی.", features="ساختار علمی استاندارد\nفرمول‌نویسی تمیز\nهماهنگ با ویدئو پروژکتور", rating=4.6, sales=24),
            dict(title="قالب گزارش عملکرد سالانه و KPI شرکتی", category="business", slides=30, price=280000, discount_price=219000, static_cover="/static/images/slogan.webp", description="مناسب مدیران فروش، بازاریابی و منابع انسانی برای ارائه گزارش‌های فصلی و سالانه.", features="داشبوردهای مدیریتی\nچارت‌های اکسل متصل\nکاورهای متنوع", rating=4.9, sales=51),
        ]
        for t in templates:
            ShopTemplate.objects.get_or_create(
                title=t['title'],
                defaults={**t, 'user': author, 'category_ref': cat_map.get(t['category'])},
            )

        # 3. Articles (Post)
        if author:
            articles = [
                dict(
                    title="۱۰ اصل طلایی برای طراحی پاورپوینت دفاع پایان‌نامه",
                    category="article",
                    description="راهنمای گام‌به‌گام برای چیدمان اسلایدهای دفاع، مدیریت زمان ارائه و انتقال شفاف یافته‌های پژوهشی به داوران بدون سردرگمی.",
                    body="جلسه دفاع از پایان‌نامه‌ یکی از مهم‌ترین مراحل تحصیلی است. اسلایدهای تمیز، فونت خوانا، نمودارهای شفاف و مدیریت زمان (۱۸ تا ۲۲ اسلاید برای ۲۰ دقیقه) کلید موفقیت شما در برابر هیئت داوران است.",
                    static_poster="/static/images/article-thesis-defense.webp",
                ),
                dict(
                    title="انتخاب پالت رنگی حرفه‌ای در ارائه‌های شرکتی و بیزنسی",
                    category="article",
                    description="روانشناسی رنگ‌ها در ارائه‌های تجاری و ترکیب کنتراست مناسب جهت جلب اعتماد سرمایه‌گذاران و تمرکز نگاه مخاطب بر داده‌های کلیدی.",
                    body="استفاده از قانون ۶۰-۳۰-۱۰ در رنگ‌بندی اسلایدها باعث می‌شود ارائه شما حرفه‌ای، خوانا و منسجم به نظر برسد و توجه مخاطب دقیقاً روی اعداد و پیام اصلی بماند.",
                    static_poster="/static/images/article-corporate-palette.webp",
                ),
                dict(
                    title="چگونه محتوای شلوغ را به اسلایدهای مینیمال و گیرا تبدیل کنیم؟",
                    category="article",
                    description="تکنیک‌های ساده برای تلخیص متون طولانی، استفاده هوشمندانه از فضای منفی (فضای خالی) و تبدیل پاراگراف‌های سنگین به دیاگرام‌های بصری.",
                    body="هر اسلاید فقط باید یک پیام اصلی داشته باشد. به جای کپی کردن پاراگراف‌های طولانی، از تیترهای کوتاه، آیکون‌های استاندارد و فضای سفید کافی استفاده کنید.",
                    static_poster="/static/images/article-minimal-slides.webp",
                ),
            ]
            for a in articles:
                Post.objects.get_or_create(
                    title=a['title'],
                    defaults={**a, 'user': author, 'is_published': True},
                )

        # 4. Portfolio Items
        portfolio_items = [
            ("طراحی پایان‌نامه ارشد", "Academic", "/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp", 1),
            ("ارائه بیزنسی و شرکتی", "business", "/static/images/portfolio-cover2.webp", 2),
            ("پاورپوینت کارگاه آموزشی", "educational", "/static/images/portfolio-cover3.webp", 3),
            ("پچ‌دک استارتاپ و سرمایه‌گذاری", "business", "/static/images/slogan.webp", 4),
            ("طراحی اینفوگرافیک تخصصی", "infographic", "/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp", 5),
            ("ارائه سمینار دکتری", "Academic", "/static/images/portfolio-cover2.webp", 6),
            ("گزارش سالانه سازمانی", "business", "/static/images/portfolio-cover3.webp", 7),
            ("پاورپوینت پزشکی و داروسازی", "Academic", "/static/images/slogan.webp", 8),
        ]
        for title, cat, img, order in portfolio_items:
            PortfolioItem.objects.get_or_create(
                title=title,
                defaults={'category': cat, 'static_image': img, 'order': order, 'is_published': True},
            )

        # 5. FAQs
        faqs = [
            ("چرا سفارش طراحی پاورپوینت حرفه‌ای بدهیم؟", "پاورپوینت حرفه‌ای باعث انتقال واضح‌تر مفاهیم، افزایش تمرکز مخاطب و ارتقای کیفیت ارائه در محیط‌های دانشگاهی و شرکتی می‌شود.", "all", 1),
            ("قیمت انجام پاورپوینت چگونه محاسبه می‌شود؟", "قیمت بر اساس تعداد اسلاید، سطح طراحی، میزان تولید محتوای اختصاصی و زمان تحویل محاسبه می‌شود.", "all", 2),
            ("آیا سفارش پاورپوینت فوری انجام می‌دهید؟", "بله، امکان تحویل فوری وجود دارد و هزینه بر اساس فوریت پروژه تعیین می‌شود.", "all", 3),
            ("مراحل سفارش ساخت پاورپوینت چگونه است؟", "ابتدا سفارش ثبت می‌شود، سپس نیازهای پروژه بررسی شده و طراحی اسلایدها آغاز می‌شود. پس از ارسال نسخه اولیه، اصلاحات انجام شده و نسخه نهایی تحویل داده می‌شود.", "all", 4),
            ("آیا فایل نهایی کاملاً قابل ویرایش است؟", "بله، فایل نهایی با فرمت PPTX استاندارد تحویل داده می‌شود و تمام متن‌ها، نمودارها و رنگ‌ها قابل ویرایش هستند.", "all", 5),
        ]
        for q, a, page, order in faqs:
            FAQ.objects.get_or_create(
                question=q,
                defaults={'answer': a, 'page': page, 'order': order, 'is_active': True},
            )

        self.stdout.write(self.style.SUCCESS(
            f'Seed complete: {Category.objects.count()} categories, '
            f'{ShopTemplate.objects.count()} templates, '
            f'{Post.objects.count()} posts, '
            f'{PortfolioItem.objects.count()} portfolio items, '
            f'{FAQ.objects.count()} FAQs.'
        ))
