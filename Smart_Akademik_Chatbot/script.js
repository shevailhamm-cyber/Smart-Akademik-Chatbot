// ============================================
// SMART ACADEMIC CHATBOT - DASHBOARD SCRIPT
// ============================================

// ============================================
// DATA
// ============================================
const dataset = {
    questions: [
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
    ],
    answers: [
        "Jadwal kuliah Kecerdasan Buatan adalah setiap Kamis pukul 10:00-11:30 WIB di Ruang 501.",
        "Mata kuliah Kecerdasan Buatan dimulai pukul 10:00 WIB dan berakhir pukul 11:30 WIB.",
        "Ruang kuliah Kecerdasan Buatan berada di Ruang 501 Gedung FTI.",
        "Dosen pengampu adalah Muhammad Givi Efgivia, Dr., Ir., M.Kom.",
        "Mata kuliah semester ini: Kecerdasan Buatan, Pemrograman Web, Basis Data, Jaringan Komputer, Statistika.",
        "Untuk mengisi KRS, login ke SIAKAD, pilih menu 'KRS', lalu pilih mata kuliah.",
        "Batas akhir pengisian KRS adalah 2 minggu sebelum perkuliahan dimulai.",
        "SKS maksimal yang bisa diambil adalah 24 SKS per semester.",
        "Ya, KRS bisa diubah selama masa revisi yang berlangsung 1 minggu.",
        "Jika terjadi kesalahan, hubungi bagian akademik atau dosen pembimbing akademik.",
        "Untuk mengajukan judul skripsi, kirim proposal ke koordinator skripsi melalui SIAKAD.",
        "Syarat: minimal lulus 110 SKS, tidak ada nilai D/E, lulus semua prasyarat.",
        "Minimal SKS untuk mengambil skripsi adalah 110 SKS.",
        "Koordinator skripsi adalah Bapak/Ibu [Nama Koordinator].",
        "Bimbingan skripsi dilakukan minimal 8 kali pertemuan dengan dosen pembimbing.",
        "Jadwal sidang skripsi dilaksanakan setiap minggu ke-3 setiap bulan.",
        "Untuk mendaftar sidang, isi formulir di SIAKAD dan lampirkan berkas persyaratan.",
        "Syarat: selesai bimbingan, persetujuan pembimbing, dan bebas pustaka.",
        "Biaya sidang adalah Rp 500.000 (termasuk administrasi dan konsumsi).",
        "Batas pendaftaran sidang adalah 2 minggu sebelum tanggal sidang.",
        "STI adalah program studi yang menggabungkan sistem informasi dan teknologi informasi.",
        "Prospek kerja: System Analyst, IT Consultant, Database Administrator, Web Developer, Data Scientist.",
        "IPK = (Σ nilai × SKS) ÷ Total SKS.",
        "KRS adalah Kartu Rencana Studi, daftar mata kuliah yang diambil mahasiswa.",
        "Libur semester berlangsung selama 2 minggu setelah ujian akhir semester."
    ],
    categories: [
        'Jadwal', 'Jadwal', 'Jadwal', 'Jadwal', 'Jadwal',
        'KRS', 'KRS', 'KRS', 'KRS', 'KRS',
        'Skripsi', 'Skripsi', 'Skripsi', 'Skripsi', 'Skripsi',
        'Sidang', 'Sidang', 'Sidang', 'Sidang', 'Sidang',
        'Info', 'Info', 'Info', 'Info', 'Info'
    ]
};

// ============================================
// FEEDBACK DATA
// ============================================
let feedbackData = [
    { id: 1, text: 'Sistem chatbot ini sangat membantu dan responsif!', sentiment: 'positive', rating: 5, date: '2026-06-15' },
    { id: 2, text: 'Cukup baik, tapi perlu peningkatan dalam pemahaman pertanyaan.', sentiment: 'neutral', rating: 3, date: '2026-06-14' },
    { id: 3, text: 'Chatbotnya bagus, informasi yang diberikan sangat akurat.', sentiment: 'positive', rating: 5, date: '2026-06-13' }
];

let starRating = 0;
let chartInstances = {};

// ============================================
// DATE TIME
// ============================================
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    document.getElementById('current-datetime').textContent = now.toLocaleDateString('id-ID', options);
}
updateDateTime();
setInterval(updateDateTime, 60000);

// ============================================
// NAVIGATION
// ============================================
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        const page = this.dataset.page;
        
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        this.classList.add('active');
        
        document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
        document.getElementById(`page-${page}`).classList.add('active');
        
        if (page === 'dashboard') initCharts();
        if (page === 'dataset') renderDataset();
        if (page === 'feedback') renderFeedback();
    });
});

// ============================================
// CHARTS
// ============================================
function initCharts() {
    Object.values(chartInstances).forEach(chart => chart?.destroy());
    chartInstances = {};
    
    // 1. Category Chart (Pie)
    const ctx1 = document.getElementById('categoryChart').getContext('2d');
    const catCounts = dataset.categories.reduce((acc, cat) => {
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {});
    
    chartInstances.category = new Chart(ctx1, {
        type: 'doughnut',
        data: {
            labels: Object.keys(catCounts),
            datasets: [{
                data: Object.values(catCounts),
                backgroundColor: ['#4361ee', '#4caf50', '#ff9800', '#f44336', '#9c27b0'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { font: { size: 10 } } }
            }
        }
    });
    
    // 2. Confidence Chart (Bar)
    const ctx2 = document.getElementById('confidenceChart').getContext('2d');
    const confData = [0.85, 0.72, 0.78, 0.65, 0.88, 0.70, 0.82, 0.75, 0.90, 0.68];
    
    chartInstances.confidence = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: ['Q1','Q2','Q3','Q4','Q5','Q6','Q7','Q8','Q9','Q10'],
            datasets: [{
                label: 'Confidence',
                data: confData,
                backgroundColor: confData.map(d => d > 0.7 ? '#4caf50' : '#ff9800'),
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { min: 0, max: 1, ticks: { stepSize: 0.2 } }
            }
        }
    });
}

// ============================================
// CHATBOT
// ============================================
function getBotResponse(question) {
    const processedQ = question.toLowerCase().trim();
    let bestMatch = null;
    let bestScore = 0;
    
    dataset.questions.forEach((q, index) => {
        const processed = q.toLowerCase();
        const words1 = processedQ.split(' ');
        const words2 = processed.split(' ');
        const common = words1.filter(w => words2.includes(w));
        const score = common.length / Math.max(words1.length, words2.length);
        
        if (score > bestScore) {
            bestScore = score;
            bestMatch = index;
        }
    });
    
    if (bestScore > 0.2 && bestMatch !== null) {
        return { answer: dataset.answers[bestMatch], confidence: Math.round(bestScore * 100) };
    }
    
    return { 
        answer: "Maaf, saya tidak memahami pertanyaan Anda. Silakan tanyakan tentang jadwal kuliah, KRS, skripsi, atau jadwal sidang.",
        confidence: 0
    };
}

function sendMessage() {
    const input = document.getElementById('chat-input-field');
    const question = input.value.trim();
    if (!question) return;
    
    addMessage(question, 'user');
    input.value = '';
    
    const response = getBotResponse(question);
    setTimeout(() => {
        addMessage(response.answer, 'bot');
        if (response.confidence > 0) {
            const lastMsg = document.querySelector('.message.bot:last-child .message-content');
            const conf = document.createElement('span');
            conf.style.cssText = 'font-size: 10px; color: #6c757d; display: block; margin-top: 4px;';
            conf.textContent = `Confidence: ${response.confidence}%`;
            lastMsg.appendChild(conf);
        }
    }, 500 + Math.random() * 500);
}

function addMessage(text, sender) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    
    const avatar = document.createElement('div');
    avatar.className = `message-avatar ${sender === 'bot' ? 'bot-avatar' : 'user-avatar'}`;
    avatar.innerHTML = sender === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    content.innerHTML = text;
    
    div.appendChild(avatar);
    div.appendChild(content);
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

// Chat events
document.getElementById('send-btn').addEventListener('click', sendMessage);
document.getElementById('chat-input-field').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
});

document.getElementById('clear-chat').addEventListener('click', () => {
    const container = document.getElementById('chat-messages');
    const firstMsg = container.querySelector('.message.bot');
    container.innerHTML = '';
    container.appendChild(firstMsg);
});

document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.getElementById('chat-input-field').value = this.dataset.question;
        sendMessage();
    });
});

// ============================================
// DATASET
// ============================================
function renderDataset() {
    const tbody = document.getElementById('dataset-body');
    tbody.innerHTML = '';
    
    dataset.questions.forEach((q, i) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${i + 1}</td>
            <td>${q}</td>
            <td>${dataset.answers[i]}</td>
            <td><span style="background:#e8f0fe;padding:2px 8px;border-radius:10px;font-size:11px;">${dataset.categories[i]}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

document.getElementById('export-csv')?.addEventListener('click', function() {
    let csv = 'No,Pertanyaan,Jawaban,Kategori\n';
    dataset.questions.forEach((q, i) => {
        csv += `${i+1},"${q}","${dataset.answers[i]}","${dataset.categories[i]}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'academic_dataset.csv';
    a.click();
});

// ============================================
// FEEDBACK
// ============================================
function renderFeedback() {
    const list = document.getElementById('feedback-list');
    list.innerHTML = '';
    
    const positive = feedbackData.filter(f => f.sentiment === 'positive').length;
    const negative = feedbackData.filter(f => f.sentiment === 'negative').length;
    
    document.getElementById('positive-count').textContent = positive;
    document.getElementById('negative-count').textContent = negative;
    
    feedbackData.forEach(f => {
        const div = document.createElement('div');
        div.className = 'feedback-item';
        div.innerHTML = `
            <div class="feedback-avatar">U</div>
            <div class="feedback-content">
                <div class="feedback-text">${f.text}</div>
                <div class="feedback-meta">
                    <span>⭐ ${f.rating}/5</span>
                    <span>${f.date}</span>
                    <span class="feedback-sentiment ${f.sentiment}">${f.sentiment.toUpperCase()}</span>
                </div>
            </div>
        `;
        list.appendChild(div);
    });
}

// Star rating
document.querySelectorAll('#star-rating i').forEach(star => {
    star.addEventListener('click', function() {
        const rating = parseInt(this.dataset.rating);
        starRating = rating;
        
        document.querySelectorAll('#star-rating i').forEach(s => {
            s.className = parseInt(s.dataset.rating) <= rating ? 'fas fa-star active' : 'far fa-star';
        });
    });
});

// Feedback form
document.getElementById('feedback-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const input = document.getElementById('feedback-input');
    const text = input.value.trim();
    
    if (!text) { alert('Silakan tulis feedback Anda.'); return; }
    if (starRating === 0) { alert('Silakan berikan rating.'); return; }
    
    const positiveWords = ['baik', 'bagus', 'membantu', 'responsif', 'akurat'];
    const negativeWords = ['buruk', 'jelek', 'kecewa', 'kurang'];
    const lowerText = text.toLowerCase();
    
    let sentiment = 'neutral';
    const posCount = positiveWords.filter(w => lowerText.includes(w)).length;
    const negCount = negativeWords.filter(w => lowerText.includes(w)).length;
    if (posCount > negCount) sentiment = 'positive';
    else if (negCount > posCount) sentiment = 'negative';
    
    feedbackData.unshift({
        id: feedbackData.length + 1,
        text: text,
        sentiment: sentiment,
        rating: starRating,
        date: new Date().toISOString().split('T')[0]
    });
    
    renderFeedback();
    input.value = '';
    starRating = 0;
    document.querySelectorAll('#star-rating i').forEach(s => s.className = 'far fa-star');
    alert('✅ Terima kasih atas feedback Anda!');
});

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initCharts, 100);
    renderDataset();
    renderFeedback();
});

console.log('✅ Smart Academic Chatbot Dashboard loaded!');
console.log(`📚 Dataset: ${dataset.questions.length} questions`);