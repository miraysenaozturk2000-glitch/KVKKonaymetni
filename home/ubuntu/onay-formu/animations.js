// ============================================
// KİŞİSEL VERİLERİN KORUNMASI SÖZLEŞMESİ
// ONAY FORMU - JAVASCRIPT MANTIK
// ============================================

// Sabitler
const TOTAL_ARTICLES = 11;
const STORAGE_KEY = 'approvalFormData';
const APPROVALS_KEY = 'articleApprovals';
const TIMESTAMP_KEY = 'approvalTimestamp';

// DOM Elementleri
const form = document.getElementById('approvalForm');
const workerNameInput = document.getElementById('workerName');
const tcIdInput = document.getElementById('tcId');
const workerAddressInput = document.getElementById('workerAddress');
const approvalDateInput = document.getElementById('approvalDate');

const displayName = document.getElementById('displayName');
const displayTc = document.getElementById('displayTc');
const displayAddress = document.getElementById('displayAddress');

const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');

const downloadReceiptBtn = document.getElementById('downloadReceiptBtn');
const downloadStatus = document.getElementById('downloadStatus');

// State
let approvals = {};
let workerData = {
    name: '',
    tcId: '',
    address: '',
    date: ''
};

// ============================================
// İNİTİYALİZASYON
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    loadFromStorage();
    initializeEventListeners();
    updateWorkerDisplay();
    updateApprovalButtons();
    updateProgress();
});

// ============================================
// OLAY DİNLEYİCİLERİ
// ============================================

function initializeEventListeners() {
    // İşçi bilgileri değişiklikleri
    workerNameInput.addEventListener('input', handleWorkerDataChange);
    tcIdInput.addEventListener('input', handleTcIdChange);
    workerAddressInput.addEventListener('input', handleWorkerDataChange);
    approvalDateInput.addEventListener('change', handleWorkerDataChange);

    // Onay butonları
    document.querySelectorAll('.approve-btn').forEach(btn => {
        btn.addEventListener('click', handleApprovalClick);
    });

    // Makbuz indirme butonu
    downloadReceiptBtn.addEventListener('click', handleDownloadReceipt);

    // Form gönderimi engelle
    form.addEventListener('submit', function(e) {
        e.preventDefault();
    });
}

// ============================================
// İŞÇİ BİLGİLERİ YÖNETİMİ
// ============================================

function handleWorkerDataChange(e) {
    const field = e.target.id;
    
    if (field === 'workerName') {
        workerData.name = e.target.value.trim();
    } else if (field === 'tcId') {
        workerData.tcId = e.target.value.trim();
    } else if (field === 'workerAddress') {
        workerData.address = e.target.value.trim();
    } else if (field === 'approvalDate') {
        workerData.date = e.target.value;
    }

    updateWorkerDisplay();
    saveToStorage();
    updateApprovalButtons();
}

function handleTcIdChange(e) {
    // Sadece sayısal karakterleri kabul et
    let value = e.target.value.replace(/[^0-9]/g, '');
    
    if (value.length > 11) {
        value = value.slice(0, 11);
    }
    
    e.target.value = value;
    
    // Hata mesajını temizle
    const tcError = document.getElementById('tcError');
    if (value.length === 11) {
        tcError.textContent = '';
    }
    
    handleWorkerDataChange(e);
}

function updateWorkerDisplay() {
    displayName.textContent = workerData.name || '-';
    displayTc.textContent = workerData.tcId || '-';
    displayAddress.textContent = workerData.address || '-';
}

function validateWorkerData() {
    let isValid = true;
    
    // Adı Soyadı kontrolü
    const nameError = document.getElementById('nameError');
    if (!workerData.name || workerData.name.length < 3) {
        nameError.textContent = 'Adı soyadı en az 3 karakter olmalıdır.';
        isValid = false;
    } else {
        nameError.textContent = '';
    }

    // T.C. Kimlik No kontrolü
    const tcError = document.getElementById('tcError');
    if (!workerData.tcId || workerData.tcId.length !== 11 || !/^\d{11}$/.test(workerData.tcId)) {
        tcError.textContent = 'T.C. Kimlik No 11 haneli sayısal olmalıdır.';
        isValid = false;
    } else {
        tcError.textContent = '';
    }

    // Adres kontrolü
    const addressError = document.getElementById('addressError');
    if (!workerData.address || workerData.address.length < 5) {
        addressError.textContent = 'Adres en az 5 karakter olmalıdır.';
        isValid = false;
    } else {
        addressError.textContent = '';
    }

    // Tarih kontrolü
    const dateError = document.getElementById('dateError');
    if (!workerData.date) {
        dateError.textContent = 'Tarih seçilmelidir.';
        isValid = false;
    } else {
        dateError.textContent = '';
    }

    return isValid;
}

// ============================================
// ONAY AKIŞI YÖNETİMİ
// ============================================

function handleApprovalClick(e) {
    e.preventDefault();

    // İşçi bilgilerini doğrula
    if (!validateWorkerData()) {
        alert('Lütfen tüm işçi bilgilerini doğru şekilde doldurunuz.');
        return;
    }

    const articleNum = parseInt(e.target.dataset.article);

    // Sıralı onay kontrolü - önceki maddelerin onaylanıp onaylanmadığını kontrol et
    for (let i = 1; i < articleNum; i++) {
        if (!approvals[i]) {
            alert(`Lütfen önce Madde ${i}'yi onaylayınız.`);
            return;
        }
    }

    // Maddeyi onayla
    approvals[articleNum] = true;
    const timestamp = new Date().toISOString();
    
    // Zaman damgasını kaydet
    if (!localStorage.getItem(TIMESTAMP_KEY)) {
        localStorage.setItem(TIMESTAMP_KEY, timestamp);
    }

    // Depolama alanına kaydet
    saveToStorage();

    // UI'ı güncelle
    updateArticleText(articleNum);
    updateApprovalButtons();
    updateProgress();
    updateArticleDisplay(articleNum);
    scrollToNextArticle(articleNum);
}

function updateArticleDisplay(articleNum) {
    const article = document.getElementById(`article${articleNum}`);
    const status = document.getElementById(`status${articleNum}`);
    const btn = article.querySelector('.approve-btn');

    // Maddeyi onaylandı olarak işaretle
    article.classList.add('approved');
    
    // Durum mesajını göster
    status.textContent = '✓ Onaylandı';
    status.classList.add('show');

    // Butonu devre dışı bırak
    btn.disabled = true;
    btn.textContent = 'ONAYLANDI ✓';
}

function updateArticleText(articleNum) {
    if (articleNum === TOTAL_ARTICLES) {
        const article11 = document.getElementById('article11');
        const dateString = workerData.date;
        const formattedDate = dateString ? formatDateForArticle(dateString) : '…../…../……';
        
        // Madde 11'in metnini güncelle
        const newText = `İşbu sözleşme ${formattedDate} tarihinde imza altına alınmış olup 11 (on bir) maddeden oluşmaktadır.`;
        
        // Madde 11'in ilk paragrafını bul ve güncelle
        const paragraph = article11.querySelector('p:not(.signature-line):not(.declaration)');
        if (paragraph) {
            paragraph.textContent = newText;
        }
    }
}
    const article = document.getElementById(`article${articleNum}`);
    const status = document.getElementById(`status${articleNum}`);
    const btn = article.querySelector('.approve-btn');

    // Maddeyi onaylandı olarak işaretle
    article.classList.add('approved');
    
    // Durum mesajını göster
    status.textContent = '✓ Onaylandı';
    status.classList.add('show');

    // Butonu devre dışı bırak
    btn.disabled = true;
    btn.textContent = 'ONAYLANDI ✓';
}

function scrollToNextArticle(currentArticle) {
    if (currentArticle < TOTAL_ARTICLES) {
        const nextArticle = document.getElementById(`article${currentArticle + 1}`);
        if (nextArticle) {
            setTimeout(() => {
                nextArticle.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 300);
        }
    } else {
        // Son madde onaylandı - makbuz bölümüne kaydır
        const receiptSection = document.querySelector('.receipt-section');
        if (receiptSection) {
            setTimeout(() => {
                receiptSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 300);
        }
    }
}

function updateApprovalButtons() {
    for (let i = 1; i <= TOTAL_ARTICLES; i++) {
        const btn = document.querySelector(`[data-article="${i}"]`);
        const article = document.getElementById(`article${i}`);

        if (!btn) continue;

        // İlk madde: işçi bilgileri gerekli
        if (i === 1) {
            btn.disabled = approvals[i] || !validateWorkerData();
        } else {
            // Diğer maddeler: önceki madde onaylanmış mı?
            btn.disabled = approvals[i] || !approvals[i - 1];
        }

        // Eğer zaten onaylandıysa, butonu devre dışı bırak ve metni değiştir
        if (approvals[i]) {
            btn.disabled = true;
            btn.textContent = 'ONAYLANDI ✓';
            article.classList.add('approved');
            const status = document.getElementById(`status${i}`);
            status.textContent = '✓ Onaylandı';
            status.classList.add('show');
        }
    }

    // Makbuz indirme butonunu güncelle
    const allApproved = Object.keys(approvals).length === TOTAL_ARTICLES &&
                        Object.values(approvals).every(v => v === true);
    downloadReceiptBtn.disabled = !allApproved;

    if (allApproved) {
        downloadStatus.textContent = 'Makbuzunuzu indirebilirsiniz.';
        downloadStatus.style.color = '#4CAF50';
    } else {
        const approvedCount = Object.values(approvals).filter(v => v === true).length;
        downloadStatus.textContent = `${approvedCount}/${TOTAL_ARTICLES} madde onaylandı.`;
        downloadStatus.style.color = '#666666';
    }
}

// ============================================
// İLERLEME GÖSTERGESI
// ============================================

function updateProgress() {
    const approvedCount = Object.values(approvals).filter(v => v === true).length;
    const percentage = Math.round((approvedCount / TOTAL_ARTICLES) * 100);

    progressFill.style.width = percentage + '%';
    progressPercent.textContent = percentage;
}

// ============================================
// YEREL SAKLAMA (LOCALSTORAGE)
// ============================================

function saveToStorage() {
    const data = {
        workerData: workerData,
        approvals: approvals,
        timestamp: localStorage.getItem(TIMESTAMP_KEY) || null
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    
    if (stored) {
        try {
            const data = JSON.parse(stored);
            
            // İşçi verilerini yükle
            if (data.workerData) {
                workerData = data.workerData;
                workerNameInput.value = workerData.name || '';
                tcIdInput.value = workerData.tcId || '';
                workerAddressInput.value = workerData.address || '';
                approvalDateInput.value = workerData.date || '';
            }

            // Onayları yükle
            if (data.approvals) {
                approvals = data.approvals;
            }

            // Zaman damgasını yükle
            if (data.timestamp) {
                localStorage.setItem(TIMESTAMP_KEY, data.timestamp);
            }
        } catch (e) {
            console.error('Saklanan veriler yüklenirken hata:', e);
        }
    }
}

function clearStorage() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TIMESTAMP_KEY);
}

// ============================================
// PDF MAKBUZ İNDİRME
// ============================================

function handleDownloadReceipt(e) {
    e.preventDefault();

    // Tüm maddelerin onaylanıp onaylanmadığını kontrol et
    const allApproved = Object.keys(approvals).length === TOTAL_ARTICLES &&
                        Object.values(approvals).every(v => v === true);

    if (!allApproved) {
        alert('Lütfen tüm maddeleri onaylayınız.');
        return;
    }

    // Makbuz verilerini hazırla
    const receiptData = {
        name: workerData.name,
        tcId: workerData.tcId,
        address: workerData.address,
        date: workerData.date,
        timestamp: localStorage.getItem(TIMESTAMP_KEY)
    };

    // HTML makbuzunu oluştur
    const receiptHTML = generateReceiptHTML(receiptData);

    // PDF'e dönüştür ve indir
    downloadPDF(receiptHTML, 'onay-makbuzu.pdf');
}

function generateReceiptHTML(data) {
    const formattedDate = formatDate(data.date);
    const formattedTimestamp = formatDateTime(data.timestamp);

    return `
        <!DOCTYPE html>
        <html lang="tr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Onay Makbuzu</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    color: #333333;
                    background-color: #ffffff;
                    padding: 40px;
                }
                
                .receipt-container {
                    max-width: 800px;
                    margin: 0 auto;
                    background-color: #ffffff;
                    padding: 40px;
                    border: 1px solid #e0e0e0;
                    border-radius: 8px;
                }
                
                .receipt-header {
                    text-align: center;
                    border-bottom: 3px solid #004C97;
                    padding-bottom: 20px;
                    margin-bottom: 30px;
                }
                
                .receipt-header h1 {
                    color: #004C97;
                    font-size: 24px;
                    font-weight: 700;
                    margin-bottom: 5px;
                }
                
                .receipt-header h2 {
                    color: #003d78;
                    font-size: 18px;
                    font-weight: 600;
                }
                
                .receipt-section {
                    margin: 25px 0;
                    padding: 20px;
                    background-color: #f5f5f5;
                    border-left: 4px solid #004C97;
                    border-radius: 4px;
                }
                
                .receipt-section h3 {
                    color: #004C97;
                    font-size: 14px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin-bottom: 12px;
                }
                
                .receipt-section p {
                    margin: 8px 0;
                    font-size: 13px;
                    line-height: 1.8;
                }
                
                .receipt-section strong {
                    color: #003d78;
                    font-weight: 600;
                }
                
                .receipt-footer {
                    text-align: center;
                    margin-top: 40px;
                    padding-top: 20px;
                    border-top: 1px solid #e0e0e0;
                    font-size: 11px;
                    color: #666666;
                    font-style: italic;
                }
                
                .approval-mark {
                    display: inline-block;
                    background-color: #4CAF50;
                    color: white;
                    padding: 5px 10px;
                    border-radius: 4px;
                    font-weight: 700;
                    margin-left: 10px;
                    font-size: 12px;
                }
                
                @media print {
                    body {
                        padding: 0;
                    }
                    .receipt-container {
                        border: none;
                        box-shadow: none;
                    }
                }
            </style>
        </head>
        <body>
            <div class="receipt-container">
                <div class="receipt-header">
                    <h1>KİŞİSEL VERİLERİN KORUNMASI SÖZLEŞMESİ</h1>
                    <h2>ONAY MAKBUZU</h2>
                </div>
                
                <div class="receipt-section">
                    <h3>İŞÇİ BİLGİLERİ</h3>
                    <p><strong>Adı Soyadı:</strong> ${escapeHTML(data.name)}</p>
                    <p><strong>T.C. Kimlik No:</strong> ${escapeHTML(data.tcId)}</p>
                    <p><strong>Adresi:</strong> ${escapeHTML(data.address)}</p>
                </div>
                
                <div class="receipt-section">
                    <h3>İŞVEREN BİLGİLERİ</h3>
                    <p><strong>İşveren:</strong> BURAY DEMİRYOLU İNŞAAT A.Ş.</p>
                    <p><strong>Adres:</strong> Ahlatlıbel Mah. 1902. Sok. NO: 43 ÇANKAYA / ANKARA</p>
                </div>
                
                <div class="receipt-section">
                    <h3>ONAY TARİHİ</h3>
                    <p><strong>Tarih:</strong> ${formattedDate}</p>
                    <p><strong>Saat:</strong> ${formattedTimestamp}</p>
                </div>
                
                <div class="receipt-section">
                    <h3>ONAYLANAN MADDELER</h3>
                    <p>Tüm 11 madde başarıyla onaylanmıştır. <span class="approval-mark">✓ ONAYLANDI</span></p>
                </div>
                
                <div class="receipt-footer">
                    <p>Bu makbuz sözleşme metnini içermez; sadece kim tarafından hangi tarihte okunup onaylandığını gösterir.</p>
                </div>
            </div>
        </body>
        </html>
    `;
}

function downloadPDF(htmlContent, filename) {
    // Yeni bir pencere aç
    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Yazdırma iletişim kutusunu aç
    setTimeout(() => {
        printWindow.print();
        
        // Kullanıcı yazdırmayı iptal etse de pencerenin kapanması için
        setTimeout(() => {
            printWindow.close();
        }, 1000);
    }, 250);

    // Alternatif: Canvas/Blob kullanarak indir (opsiyonel)
    // Bu yöntem daha karmaşık olduğu için yazdırma yöntemi tercih edilmiştir
}

// ============================================
// YARDIMCI FONKSİYONLAR
// ============================================

function formatDateForArticle(dateString) {
    if (!dateString) return '…../…../……';
    const parts = dateString.split('-'); // YYYY-MM-DD
    if (parts.length !== 3) return '…../…../……';
    
    const [year, month, day] = parts;
    return `${day}.${month}.${year}`;
}

function formatDate(dateString) {
    if (!dateString) return '-';
    
    const date = new Date(dateString + 'T00:00:00');
    const options = { year: 'numeric', month: 'long', day: 'numeric', locale: 'tr-TR' };
    
    return date.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatDateTime(isoString) {
    if (!isoString) return '-';
    
    const date = new Date(isoString);
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    
    return date.toLocaleDateString('tr-TR', options) + ' ' +
           date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function escapeHTML(text) {
    if (!text) return '';
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// HATA AYIKLAMA VE KONTROL
// ============================================

// Konsol yardımcı fonksiyonları (geliştirme sırasında)
window.debugForm = {
    getApprovals: () => approvals,
    getWorkerData: () => workerData,
    clearAll: () => {
        clearStorage();
        location.reload();
    },
    getProgress: () => {
        const approvedCount = Object.values(approvals).filter(v => v === true).length;
        return `${approvedCount}/${TOTAL_ARTICLES} madde onaylandı.`;
    }
};

// Sayfa kapatılmadan önce uyarı (isteğe bağlı)
window.addEventListener('beforeunload', function(e) {
    const approvedCount = Object.values(approvals).filter(v => v === true).length;
    if (approvedCount > 0 && approvedCount < TOTAL_ARTICLES) {
        e.preventDefault();
        e.returnValue = 'Onay işlemi tamamlanmamıştır. Sayfayı kapatmak istediğinizden emin misiniz?';
    }
});

