"""
Bottle Telegram Bot
Handles bot commands and launches the Mini App.
"""

import os
import logging
from dotenv import load_dotenv
from telegram import (
    Update,
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    WebAppInfo,
    MenuButtonWebApp,
)
from telegram.ext import (
    Application,
    CommandHandler,
    MessageHandler,
    CallbackQueryHandler,
    ContextTypes,
    filters,
)

load_dotenv()

logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO,
)
logger = logging.getLogger(__name__)

BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
APP_URL = os.getenv("APP_URL", "https://your-app.vercel.app")
WEBHOOK_URL = os.getenv("WEBHOOK_URL", "")


# ── Command handlers ──────────────────────────────────────────────────────────

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Handle /start command — show the Mini App button."""
    user = update.effective_user
    first_name = user.first_name if user else "there"

    keyboard = InlineKeyboardMarkup([
        [
            InlineKeyboardButton(
                text="🍾 Open Bottle",
                web_app=WebAppInfo(url=APP_URL),
            )
        ],
        [
            InlineKeyboardButton(
                text="📖 How it works",
                callback_data="how_it_works",
            ),
            InlineKeyboardButton(
                text="💬 Support",
                url="https://t.me/bottlesupport",
            ),
        ],
    ])

    welcome_text = (
        f"👋 Hey {first_name}! Welcome to *Bottle* 🍾\n\n"
        "Bottle is a social discovery app for Ethiopia and Africa — "
        "built right inside Telegram.\n\n"
        "✨ *What you can do:*\n"
        "• Discover people near you\n"
        "• Like and match with interesting profiles\n"
        "• Chat with your matches\n\n"
        "Tap the button below to get started! 👇"
    )

    await update.message.reply_text(
        welcome_text,
        parse_mode="Markdown",
        reply_markup=keyboard,
    )


async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Handle /help command."""
    help_text = (
        "🍾 *Bottle Help*\n\n"
        "*Commands:*\n"
        "/start — Open the app\n"
        "/help — Show this message\n"
        "/profile — View your profile\n"
        "/matches — See your matches\n\n"
        "*Having issues?*\n"
        "Contact us at @bottlesupport"
    )
    await update.message.reply_text(help_text, parse_mode="Markdown")


async def profile_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Handle /profile command."""
    keyboard = InlineKeyboardMarkup([
        [
            InlineKeyboardButton(
                text="👤 View Profile",
                web_app=WebAppInfo(url=f"{APP_URL}?view=profile"),
            )
        ]
    ])
    await update.message.reply_text(
        "Tap below to view and edit your profile:",
        reply_markup=keyboard,
    )


async def matches_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Handle /matches command."""
    keyboard = InlineKeyboardMarkup([
        [
            InlineKeyboardButton(
                text="💌 View Matches",
                web_app=WebAppInfo(url=f"{APP_URL}?view=matches"),
            )
        ]
    ])
    await update.message.reply_text(
        "Tap below to see your matches:",
        reply_markup=keyboard,
    )


async def callback_handler(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Handle inline button callbacks."""
    query = update.callback_query
    await query.answer()

    if query.data == "how_it_works":
        text = (
            "🍾 *How Bottle Works*\n\n"
            "1️⃣ *Set up your profile* — Add a bio, photos, and interests\n\n"
            "2️⃣ *Discover people* — Swipe through profiles near you\n\n"
            "3️⃣ *Match* — When two people like each other, it's a match!\n\n"
            "4️⃣ *Chat* — Start a conversation right inside Telegram\n\n"
            "It's that simple! 🎉"
        )
        keyboard = InlineKeyboardMarkup([
            [
                InlineKeyboardButton(
                    text="🍾 Open Bottle",
                    web_app=WebAppInfo(url=APP_URL),
                )
            ]
        ])
        await query.edit_message_text(
            text, parse_mode="Markdown", reply_markup=keyboard
        )


async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Handle regular messages."""
    keyboard = InlineKeyboardMarkup([
        [
            InlineKeyboardButton(
                text="🍾 Open Bottle",
                web_app=WebAppInfo(url=APP_URL),
            )
        ]
    ])
    await update.message.reply_text(
        "Use the button below to open Bottle! 👇",
        reply_markup=keyboard,
    )


# ── Setup ─────────────────────────────────────────────────────────────────────

async def post_init(application: Application) -> None:
    """Set up the bot menu button after initialization."""
    await application.bot.set_chat_menu_button(
        menu_button=MenuButtonWebApp(
            text="Open Bottle",
            web_app=WebAppInfo(url=APP_URL),
        )
    )
    logger.info("Menu button set to Mini App")


def main() -> None:
    if not BOT_TOKEN:
        raise ValueError("TELEGRAM_BOT_TOKEN is not set!")

    app = (
        Application.builder()
        .token(BOT_TOKEN)
        .post_init(post_init)
        .build()
    )

    # Register handlers
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("help", help_command))
    app.add_handler(CommandHandler("profile", profile_command))
    app.add_handler(CommandHandler("matches", matches_command))
    app.add_handler(CallbackQueryHandler(callback_handler))
    app.add_handler(
        MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message)
    )

    if WEBHOOK_URL:
        # Production: use webhook
        logger.info(f"Starting bot with webhook: {WEBHOOK_URL}")
        app.run_webhook(
            listen="0.0.0.0",
            port=8443,
            url_path=BOT_TOKEN,
            webhook_url=f"{WEBHOOK_URL}/{BOT_TOKEN}",
        )
    else:
        # Development: use polling
        logger.info("Starting bot with polling (development mode)")
        app.run_polling(allowed_updates=Update.ALL_TYPES)


if __name__ == "__main__":
    main()
