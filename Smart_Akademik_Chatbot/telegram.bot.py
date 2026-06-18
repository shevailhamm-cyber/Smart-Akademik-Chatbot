# ============================================
# TELEGRAM BOT - SMART ACADEMIC CHATBOT
# Install: pip install python-telegram-bot
# ============================================

import logging
import re
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, CallbackQueryHandler, filters, ContextTypes

# ============================================
# KONFIGURASI
# ============================================
BOT_TOKEN = "8786507025:AAHf8GFt4Gt3EbMkEICtEh3EMntEyNXLtX4"  # Ganti dengan token dari BotFather

# ============================================
# DATASET
# ============================================
QUESTIONS = [
    "Kapan jadwal kuliah Kecerdasan Buatan?",
    "Jam berapa matkul Kecerdasan Buatan dimulai?",
    "Di mana ruang kuliah Kecerdasan Buatan?",
    "Siapa dosen pengampu Kecerdasan Buatan?",
    "Apa saja mata kuliah yang diambil semester ini?",
    "Bagaimana cara mengisi KRS?",
    "Kapan batas akhir pengisian KRS?",
    "Berapa SKS maksimal yang bisa diambil?",
    "Apakah KRS bisa diubah setelah diisi?",
    "Bagaimana jika terjadi kesalahan pengisian KRS?",
    "Bagaimana cara mengajukan judul skripsi?",
    "Syarat apa saja untuk mengambil skripsi?",
    "Berapa minimal SKS untuk mengambil skripsi?",
    "Siapa koordinator skripsi?",
    "Bagaimana proses bimbingan skripsi?",
    "Kapan jadwal sidang skripsi?",
    "Bagaimana cara mendaftar sidang?",
    "Syarat mendaftar sidang apa saja?",
    "Berapa biaya sidang?",
    "Kapan batas pendaftaran sidang?",
    "Apa itu Sistem dan Teknologi Informasi?",
    "Apa saja prospek kerja lulusan STI?",
    "Bagaimana cara menghitung IPK?",
    "Apa itu KRS?",
    "Kapan libur semester?"
]

ANSWERS = [
    "📚 *Jadwal Kecerdasan Buatan*: Setiap Kamis pukul 10:00-11:30 WIB di Ruang 501.",
    "⏰ *Jam Kuliah*: Pukul 10:00 - 11:30 WIB (Kamis).",
    "📍 *Ruang Kuliah*: Ruang 501, Gedung FTI.",
    "👨‍🏫 *Dosen Pengampu*: Muhammad Givi Efgivia, Dr., Ir., M.Kom.",
    "📖 *Mata Kuliah Semester Ini*: Kecerdasan Buatan, Pemrograman Web, Basis Data, Jaringan Komputer, Statistika.",
    "📋 *Cara Mengisi KRS*: Login ke SIAKAD → Pilih menu 'KRS' → Pilih mata kuliah.",
    "⏳ *Batas KRS*: 2 minggu sebelum perkuliahan dimulai.",
    "📊 *SKS Maksimal*: 24 SKS per semester.",
    "✅ *Revisi KRS*: Bisa diubah selama masa revisi (1 minggu).",
    "❓ *Error KRS*: Hubungi bagian akademik atau dosen pembimbing akademik.",
    "📝 *Ajukan Skripsi*: Kirim proposal ke koordinator skripsi melalui SIAKAD.",
    "📋 *Syarat Skripsi*: Minimal 110 SKS, tidak ada D/E, lulus prasyarat.",
    "📊 *Minimal SKS*: 110 SKS.",
    "👤 *Koordinator Skripsi*: [Nama Koordinator].",
    "📚 *Bimbingan Skripsi*: Minimal 8 kali pertemuan dengan dosen pembimbing.",
    "🎯 *Jadwal Sidang*: Minggu ke-3 setiap bulan.",
    "📋 *Daftar Sidang*: Isi formulir di SIAKAD + lampirkan berkas.",
    "📋 *Syarat Sidang*: Selesai bimbingan, persetujuan pembimbing, bebas pustaka.",
    "💰 *Biaya Sidang*: Rp 500.000 (termasuk administrasi & konsumsi).",
    "⏳ *Batas Daftar Sidang*: 2 minggu sebelum tanggal sidang.",
    "💡 *Apa itu STI?*: Program studi gabungan sistem informasi dan teknologi informasi.",
    "💼 *Prospek Kerja STI*: System Analyst, IT Consultant, DBA, Web Developer, Data Scientist.",
    "🧮 *Hitung IPK*: (Σ nilai × SKS) ÷ Total SKS.",
    "📋 *KRS*: Kartu Rencana Studi - daftar mata kuliah yang diambil.",
    "🎉 *Libur Semester*: 2 minggu setelah ujian akhir semester."
]

CATEGORIES = ['Jadwal']*5 + ['KRS']*5 + ['Skripsi']*5 + ['Sidang']*5 + ['Info']*5

# ============================================
# PREPROCESSING
# ============================================
def preprocess_text(text):
    text = text.lower()
    text = re.sub(r'[^a-zA-Z0-9\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

processed_questions = [preprocess_text(q) for q in QUESTIONS]

# TF-IDF Vectorizer
vectorizer = TfidfVectorizer()
question_vectors = vectorizer.fit_transform(processed_questions)

# ============================================
# CHATBOT FUNCTION
# ============================================
def get_response(user_input):
    processed = preprocess_text(user_input)
    input_vector = vectorizer.transform([processed])
    similarities = cosine_similarity(input_vector, question_vectors)
    max_similarity = np.max(similarities)
    max_index = np.argmax(similarities)
    
    if max_similarity > 0.2:
        return ANSWERS[max_index], CATEGORIES[max_index]
    else:
        return (
            "Maaf, saya tidak memahami pertanyaan Anda.\n\n"
            "Silakan tanyakan tentang:\n"
            "📚 Jadwal Kuliah\n"
            "📋 KRS\n"
            "📝 Skripsi\n"
            "🎯 Sidang\n"
            "ℹ️ Info Akademik\n\n"
            "Atau gunakan menu di bawah ini 👇",
            "unknown"
        )

# ============================================
# TELEGRAM HANDLERS
# ============================================

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handler untuk perintah /start"""
    user = update.effective_user
    welcome = (
        f"👋 *Selamat datang di Smart Academic Chatbot!*\n\n"
        f"Halo {user.first_name}! Saya asisten AI untuk informasi akademik.\n\n"
        "Saya bisa membantu dengan:\n"
        "📚 Jadwal Kuliah\n"
        "📋 KRS\n"
        "📝 Skripsi\n"
        "🎯 Jadwal Sidang\n"
        "ℹ️ Info Akademik\n\n"
        "Silakan tanyakan atau gunakan menu 👇"
    )
    
    keyboard = [
        [InlineKeyboardButton("📚 Jadwal", callback_data="jadwal")],
        [InlineKeyboardButton("📋 KRS", callback_data="krs")],
        [InlineKeyboardButton("📝 Skripsi", callback_data="skripsi")],
        [InlineKeyboardButton("🎯 Sidang", callback_data="sidang")],
        [InlineKeyboardButton("ℹ️ Info", callback_data="info")],
        [InlineKeyboardButton("❓ Bantuan", callback_data="help")]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    await update.message.reply_text(welcome, reply_markup=reply_markup, parse_mode="Markdown")

async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handler untuk perintah /help"""
    help_text = (
        "❓ *Bantuan Chatbot*\n\n"
        "Cara menggunakan:\n"
        "1. Ketik pertanyaan langsung\n"
        "2. Gunakan tombol menu\n\n"
        "Contoh pertanyaan:\n"
        "- 'Kapan jadwal Kecerdasan Buatan?'\n"
        "- 'Bagaimana cara mengisi KRS?'\n"
        "- 'Syarat skripsi?'\n"
        "- 'Kapan sidang?'"
    )
    await update.message.reply_text(help_text, parse_mode="Markdown")

async def handle_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handler untuk tombol menu"""
    query = update.callback_query
    await query.answer()
    
    category_map = {
        "jadwal": "Jadwal",
        "krs": "KRS", 
        "skripsi": "Skripsi",
        "sidang": "Sidang",
        "info": "Info",
        "help": "help"
    }
    
    category = category_map.get(query.data, "")
    
    if category == "help":
        help_text = (
            "❓ *Bantuan*\n\n"
            "Tanyakan pertanyaan langsung.\n"
            "Contoh:\n"
            "- 'Kapan jadwal kuliah?'\n"
            "- 'Cara mengisi KRS?'\n"
            "- 'Syarat skripsi?'"
        )
        await query.edit_message_text(help_text, parse_mode="Markdown")
        return
    
    # Cari jawaban berdasarkan kategori
    matching = [(QUESTIONS[i], ANSWERS[i]) for i, c in enumerate(CATEGORIES) if c == category]
    
    if matching:
        response = f"📚 *Informasi {category}*\n\n"
        for q, a in matching[:3]:
            response += f"• *{q}*\n{a}\n\n"
        response += "Ada pertanyaan lain? Ketik langsung!"
        
        keyboard = [[InlineKeyboardButton("🔙 Kembali", callback_data="back")]]
        reply_markup = InlineKeyboardMarkup(keyboard)
        await query.edit_message_text(response, reply_markup=reply_markup, parse_mode="Markdown")

async def back_to_menu(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Kembali ke menu utama"""
    query = update.callback_query
    await query.answer()
    
    keyboard = [
        [InlineKeyboardButton("📚 Jadwal", callback_data="jadwal")],
        [InlineKeyboardButton("📋 KRS", callback_data="krs")],
        [InlineKeyboardButton("📝 Skripsi", callback_data="skripsi")],
        [InlineKeyboardButton("🎯 Sidang", callback_data="sidang")],
        [InlineKeyboardButton("ℹ️ Info", callback_data="info")],
        [InlineKeyboardButton("❓ Bantuan", callback_data="help")]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    await query.edit_message_text(
        "👋 *Menu Utama*\n\nPilih kategori:",
        reply_markup=reply_markup,
        parse_mode="Markdown"
    )

async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handler untuk pesan teks"""
    user_message = update.message.text
    
    if user_message.lower() in ['help', '/help']:
        await help_command(update, context)
        return
    
    if user_message.lower() in ['menu', '/start']:
        await start(update, context)
        return
    
    response, category = get_response(user_message)
    
    if category != "unknown":
        response_text = f"🔍 *{category}*\n\n{response}"
    else:
        response_text = response
        keyboard = [
            [InlineKeyboardButton("📚 Jadwal", callback_data="jadwal")],
            [InlineKeyboardButton("📋 KRS", callback_data="krs")],
            [InlineKeyboardButton("📝 Skripsi", callback_data="skripsi")],
            [InlineKeyboardButton("🎯 Sidang", callback_data="sidang")]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        await update.message.reply_text(response_text, reply_markup=reply_markup, parse_mode="Markdown")
        return
    
    await update.message.reply_text(response_text, parse_mode="Markdown")

# ============================================
# MAIN
# ============================================
def main():
    print("🤖 Smart Academic Chatbot Telegram is running...")
    print("Press Ctrl+C to stop")
    
    app = Application.builder().token(BOT_TOKEN).build()
    
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("help", help_command))
    app.add_handler(CallbackQueryHandler(handle_callback, pattern="^(jadwal|krs|skripsi|sidang|info|help)$"))
    app.add_handler(CallbackQueryHandler(back_to_menu, pattern="^back$"))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message))
    
    app.run_polling(allowed_updates=Update.ALL_TYPES)

if __name__ == "__main__":
    main()