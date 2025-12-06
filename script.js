// ===== GLOBAL DEĞİŞKENLER =====
let currentUser = null;
let isRobotVerified = {
    login: false,
    signup: false
};
let musicPlayer = {
    audio: new Audio(),
    isPlaying: false,
    currentSong: null,
    songs: [],
    volume: 0.8
};

// ===== SAYFA YÜKLENDİĞİNDE =====
document.addEventListener('DOMContentLoaded', function() {
    initAuthPage();
    initMusicPlayer();
    loadUserData();
    
    // Tüm sayfalarda çalışacak ortak işlemler
    if (document.querySelector('.auth-page')) {
        initAuthTabs();
    }
    
    if (document.querySelector('.dashboard-page')) {
        initDashboard();
    }
    
    if (document.querySelector('.upload-container')) {
        initUploadPage();
    }
});

// ===== AUTH SAYFASI İŞLEMLERİ =====
function initAuthPage() {
    // Şifre göster/gizle
    document.querySelectorAll('.toggle-password').forEach(eye => {
        eye.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const type = input.type === 'password' ? 'text' : 'password';
            input.type = type;
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    });
    
    // Demo müzik çal
    document.querySelector('.demo-song i').addEventListener('click', function() {
        playDemoSong();
    });
}

function initAuthTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const authForms = document.querySelectorAll('.auth-form');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.dataset.tab;
            
            // Buton aktifliği
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Form göster/gizle
            authForms.forEach(form => {
                form.classList.remove('active');
                if (form.id === `${tab}-form`) {
                    form.classList.add('active');
                }
            });
            
            // Robot doğrulamasını sıfırla
            isRobotVerified[tab] = false;
            const robotCheck = document.getElementById(`robot-check-${tab}`);
            robotCheck.classList.remove('verified', 'failed');
            const statusDiv = robotCheck.querySelector('.robot-status');
            statusDiv.innerHTML = '';
            
            // Butonları sıfırla
            const authBtn = document.getElementById(`${tab}-btn`);
            authBtn.disabled = true;
        });
    });
    
    // Form submit işlemleri
    document.getElementById('login-form')?.addEventListener('submit', function(e) {
        e.preventDefault();
        loginUser();
    });
    
    document.getElementById('signup-form')?.addEventListener('submit', function(e) {
        e.preventDefault();
        signupUser();
    });
}

// ===== ROBOT DOĞRULAMA =====
function verifyRobot(formType) {
    const robotCheck = document.getElementById(`robot-check-${formType}`);
    const robotBtn = robotCheck.querySelector('.robot-btn');
    const statusDiv = robotCheck.querySelector('.robot-status');
    
    // Butonu devre dışı bırak ve loading yap
    robotBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kontrol Ediliyor...';
    robotBtn.disabled = true;
    
    // 2 saniye simüle edilmiş kontrol
    setTimeout(() => {
        // %85 başarılı robot kontrolü
        const isHuman = Math.random() > 0.15;
        
        if (isHuman) {
            // BAŞARILI
            robotCheck.classList.remove('failed');
            robotCheck.classList.add('verified');
            isRobotVerified[formType] = true;
            
            robotBtn.innerHTML = '<i class="fas fa-check-circle"></i> Doğrulandı!';
            robotBtn.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
            
            statusDiv.innerHTML = '<span class="success">✅ Robot olmadığınız doğrulandı!</span>';
            statusDiv.className = 'robot-status success';
            
            // Giriş/kayıt butonunu aktif et
            const authBtn = document.getElementById(`${formType}-btn`);
            authBtn.disabled = false;
            
            // Başarı animasyonu
            const robotIcon = robotCheck.querySelector('.robot-header i');
            robotIcon.style.animation = 'none';
            setTimeout(() => {
                robotIcon.style.animation = '';
            }, 10);
        } else {
            // BAŞARISIZ
            robotCheck.classList.remove('verified');
            robotCheck.classList.add('failed');
            isRobotVerified[formType] = false;
            
            robotBtn.innerHTML = '<i class="fas fa-redo"></i> Tekrar Dene';
            robotBtn.style.background = 'linear-gradient(135deg, #ff6b6b, #ff5252)';
            
            statusDiv.innerHTML = '<span class="error">❌ Robot olduğunuz tespit edildi! Lütfen tekrar deneyin.</span>';
            statusDiv.className = 'robot-status error';
            
            // 3 saniye sonra butonu sıfırla
            setTimeout(() => {
                robotBtn.innerHTML = '<i class="fas fa-shield-alt"></i> Robot Olmadığımı Doğrula';
                robotBtn.style.background = '';
                robotBtn.disabled = false;
                robotCheck.classList.remove('failed');
                statusDiv.innerHTML = '';
            }, 3000);
        }
    }, 2000);
}

// ===== KULLANICI İŞLEMLERİ =====
function signupUser() {
    if (!isRobotVerified.signup) {
        showMessage('Lütfen robot kontrolünü tamamlayın!', 'error');
        return;
    }
    
    const username = document.querySelector('#signup-form input[type="text"]').value;
    const email = document.querySelector('#signup-form input[type="email"]').value;
    const password = document.querySelector('#signup-form input[type="password"]:first-of-type').value;
    const password2 = document.querySelector('#signup-form input[type="password"]:last-of-type').value;
    
    // Validasyon
    if (!username || !email || !password || !password2) {
        showMessage('Tüm alanları doldurun!', 'error');
        return;
    }
    
    if (password !== password2) {
        showMessage('Şifreler eşleşmiyor!', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('Şifre en az 6 karakter olmalı!', 'error');
        return;
    }
    
    // LocalStorage'dan kullanıcıları al
    let users = JSON.parse(localStorage.getItem('bemo12_users')) || [];
    
    // Kontroller
    if (users.some(user => user.username === username)) {
        showMessage('Bu kullanıcı adı zaten alınmış!', 'error');
        return;
    }
    
    if (users.some(user => user.email === email)) {
        showMessage('Bu email zaten kayıtlı!', 'error');
        return;
    }
    
    // Yeni kullanıcı
    const newUser = {
        id: Date.now().toString(),
        username: username,
        email: email,
        password: password, // Gerçek uygulamada hash'le!
        createdAt: new Date().toISOString(),
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=1DB954&color=fff`,
        bio: 'bemo12 müzik sever',
        favorites: [],
        playlists: [
            { id: '1', name: 'Beğenilen Şarkılar', songs: [], isDefault: true }
        ],
        recentlyPlayed: []
    };
    
    users.push(newUser);
    localStorage.setItem('bemo12_users', JSON.stringify(users));
    
    // Otomatik giriş yap
    currentUser = newUser;
    localStorage.setItem('bemo12_current_user', JSON.stringify(newUser));
    
    showMessage('🎉 Kayıt başarılı! Yönlendiriliyorsunuz...', 'success');
    
    // 2 saniye sonra dashboard'a yönlendir
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 2000);
}

function loginUser() {
    if (!isRobotVerified.login) {
        showMessage('Lütfen robot kontrolünü tamamlayın!', 'error');
        return;
    }
    
    const identifier = document.querySelector('#login-form input[type="text"]').value;
    const password = document.querySelector('#login-form input[type="password"]').value;
    
    const users = JSON.parse(localStorage.getItem('bemo12_users')) || [];
    const user = users.find(u => 
        (u.username === identifier || u.email === identifier) && 
        u.password === password
    );
    
    if (user) {
        currentUser = user;
        localStorage.setItem('bemo12_current_user', JSON.stringify(user));
        
        showMessage('✅ Giriş başarılı! Yönlendiriliyorsunuz...', 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
    } else {
        showMessage('Kullanıcı adı veya şifre hatalı!', 'error');
    }
}

function logoutUser() {
    localStorage.removeItem('bemo12_current_user');
    currentUser = null;
    window.location.href = 'index.html';
}

// ===== MÜZİK PLAYER =====
function initMusicPlayer() {
    // Örnek şarkılar (gerçek uygulamada API'den gelecek)
    musicPlayer.songs = [
        {
            id: '1',
            title: 'Midnight City',
            artist: 'M83',
            album: 'Hurry Up, We\'re Dreaming',
            duration: 244,
            cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
            audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
        },
        {
            id: '2',
            title: 'Blinding Lights',
            artist: 'The Weeknd',
            album: 'After Hours',
            duration: 200,
            cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400',
            audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
        },
        {
            id: '3',
            title: 'Starboy',
            artist: 'The Weeknd ft. Daft Punk',
            album: 'Starboy',
            duration: 230,
            cover: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w-400',
            audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
        }
    ];
    
    musicPlayer.audio.volume = musicPlayer.volume;
    
    // Player kontrolleri
    document.querySelector('.play-pause-btn')?.addEventListener('click', togglePlayPause);
    document.querySelector('.prev-btn')?.addEventListener('click', playPrev);
    document.querySelector('.next-btn')?.addEventListener('click', playNext);
    
    // Volume kontrolü
    const volumeSlider = document.querySelector('.mini-volume input') || 
                        document.querySelector('.volume-control input');
    if (volumeSlider) {
        volumeSlider.addEventListener('input', function() {
            musicPlayer.volume = this.value / 100;
            musicPlayer.audio.volume = musicPlayer.volume;
        });
    }
    
    // İlk şarkıyı yükle
    if (musicPlayer.songs.length > 0 && !musicPlayer.currentSong) {
        loadSong(musicPlayer.songs[0]);
    }
}

function loadSong(song) {
    musicPlayer.currentSong = song;
    musicPlayer.audio.src = song.audio;
    
    // UI güncelle
    updatePlayerUI(song);
    
    // Otomatik çal
    musicPlayer.audio.play().then(() => {
        musicPlayer.isPlaying = true;
        updatePlayButton();
    }).catch(error => {
        console.log('Autoplay prevented:', error);
    });
}

function togglePlayPause() {
    if (!musicPlayer.currentSong) return;
    
    if (musicPlayer.isPlaying) {
        musicPlayer.audio.pause();
    } else {
        musicPlayer.audio.play();
    }
    
    musicPlayer.isPlaying = !musicPlayer.isPlaying;
    updatePlayButton();
}

function playPrev() {
    if (!musicPlayer.currentSong) return;
    
    const currentIndex = musicPlayer.songs.findIndex(s => s.id === musicPlayer.currentSong.id);
    const prevIndex = (currentIndex - 1 + musicPlayer.songs.length) % musicPlayer.songs.length;
    
    loadSong(musicPlayer.songs[prevIndex]);
}

function playNext() {
    if (!musicPlayer.currentSong) return;
    
    const currentIndex = musicPlayer.songs.findIndex(s => s.id === musicPlayer.currentSong.id);
    const nextIndex = (currentIndex + 1) % musicPlayer.songs.length;
    
    loadSong(musicPlayer.songs[nextIndex]);
}

function updatePlayButton() {
    const playBtn = document.querySelector('.play-pause-btn');
    if (!playBtn) return;
    
    const icon = playBtn.querySelector('i');
    if (musicPlayer.isPlaying) {
        icon.classList.remove('fa-play');
        icon.classList.add('fa-pause');
    } else {
        icon.classList.remove('fa-pause');
        icon.classList.add('fa-play');
    }
}

function updatePlayerUI(song) {
    // Ana player
    const playerImg = document.querySelector('.player-song img');
    const playerTitle = document.querySelector('.player-info h4');
    const playerArtist = document.querySelector('.player-info p');
    
    if (playerImg) playerImg.src = song.cover;
    if (playerTitle) playerTitle.textContent = song.title;
    if (playerArtist) playerArtist.textContent = song.artist;
    
    // Mini player
    const miniImg = document.querySelector('.mini-song-info img');
    const miniTitle = document.querySelector('.mini-song-info h4');
    const miniArtist = document.querySelector('.mini-song-info p');
    
    if (miniImg) miniImg.src = song.cover;
    if (miniTitle) miniTitle.textContent = song.title;
    if (miniArtist) miniArtist.textContent = song.artist;
}

function playDemoSong() {
    if (musicPlayer.songs.length > 0) {
        loadSong(musicPlayer.songs[0]);
        
        const playBtn = document.querySelector('.demo-song i');
        playBtn.classList.remove('fa-play');
        playBtn.classList.add('fa-pause');
        
        // 5 saniye sonra durdur
        setTimeout(() => {
            musicPlayer.audio.pause();
            musicPlayer.isPlaying = false;
            playBtn.classList.remove('fa-pause');
            playBtn.classList.add('fa-play');
        }, 5000);
    }
}

// ===== DASHBOARD =====
function initDashboard() {
    loadDashboardData();
    setupEventListeners();
    
    // Kullanıcı giriş yapmamışsa index'e yönlendir
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
}

function loadDashboardData() {
    // Kullanıcı bilgilerini yükle
    const userData = JSON.parse(localStorage.getItem('bemo12_current_user'));
    if (userData) {
        currentUser = userData;
        
        // Kullanıcı adını göster
        const welcomeUser = document.querySelector('#welcome-user');
        if (welcomeUser) {
            welcomeUser.textContent = currentUser.username;
        }
        
        // Avatar göster
        const avatar = document.querySelector('.user-avatar');
        if (avatar) {
            avatar.textContent = currentUser.username.charAt(0).toUpperCase();
            avatar.style.background = getRandomColor();
        }
    }
    
    // Örnek verilerle dashboard'u doldur
    populateDashboard();
}

function populateDashboard() {
    // Popüler şarkılar
    const popularGrid = document.querySelector('.grid-4');
    if (popularGrid) {
        const popularSongs = musicPlayer.songs.slice(0, 4);
        popularGrid.innerHTML = popularSongs.map(song => `
            <div class="card" onclick="playSong('${song.id}')">
                <img src="${song.cover}" class="card-img" alt="${song.title}">
                <div class="card-title">${song.title}</div>
                <div class="card-subtitle">${song.artist}</div>
                <div class="card-actions">
                    <button class="play-btn">
                        <i class="fas fa-play"></i>
                    </button>
                    <button class="like-btn">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    // Son dinlenenler
    const recentList = document.querySelector('.recently-played');
    if (recentList && currentUser?.recentlyPlayed) {
        recentList.innerHTML = currentUser.recentlyPlayed.slice(0, 5).map(songId => {
            const song = musicPlayer.songs.find(s => s.id === songId);
            if (!song) return '';
            return `
                <div class="recent-item" onclick="playSong('${song.id}')">
                    <img src="${song.cover}" class="recent-img">
                    <div class="recent-info">
                        <h4>${song.title}</h4>
                        <p>${song.artist}</p>
                    </div>
                    <div class="recent-time">3 dk önce</div>
                </div>
            `;
        }).join('');
    }
    
    // Önerilen çalma listeleri
    const playlistsGrid = document.querySelector('.grid-3');
    if (playlistsGrid) {
        const playlists = [
            { title: 'Chill Vibes', count: 24, color: '#FF6B6B' },
            { title: 'Workout Mix', count: 18, color: '#4ECDC4' },
            { title: 'Study Focus', count: 32, color: '#45B7D1' }
        ];
        
        playlistsGrid.innerHTML = playlists.map(playlist => `
            <div class="card card-lg" style="border-left: 5px solid ${playlist.color};">
                <div class="card-title">${playlist.title}</div>
                <div class="card-subtitle">${playlist.count} şarkı</div>
                <div class="card-actions">
                    <button class="play-btn">
                        <i class="fas fa-play"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
}

function setupEventListeners() {
    // Like butonları
    document.querySelectorAll('.like-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            this.classList.toggle('active');
            const icon = this.querySelector('i');
            if (icon.classList.contains('far')) {
                icon.classList.remove('far');
                icon.classList.add('fas');
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
            }
        });
    });
    
    // Çıkış yap
    const logoutBtn = document.querySelector('[onclick="logoutUser()"]');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logoutUser);
    }
}

function playSong(songId) {
    const song = musicPlayer.songs.find(s => s.id === songId);
    if (song) {
        loadSong(song);
        
        // Son dinlenenlere ekle
        if (currentUser) {
            if (!currentUser.recentlyPlayed) {
                currentUser.recentlyPlayed = [];
            }
            
            // Aynı şarkıyı tekrar ekleme
            currentUser.recentlyPlayed = currentUser.recentlyPlayed.filter(id => id !== songId);
            currentUser.recentlyPlayed.unshift(songId);
            
            // En fazla 10 şarkı tut
            currentUser.recentlyPlayed = currentUser.recentlyPlayed.slice(0, 10);
            
            // Güncelle
            localStorage.setItem('bemo12_current_user', JSON.stringify(currentUser));
            
            // Kullanıcı veritabanını da güncelle
            let users = JSON.parse(localStorage.getItem('bemo12_users')) || [];
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].recentlyPlayed = currentUser.recentlyPlayed;
                localStorage.setItem('bemo12_users', JSON.stringify(users));
            }
        }
    }
}

// ===== UPLOAD SAYFASI =====
function initUploadPage() {
    const uploadArea = document.querySelector('.upload-area');
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'audio/*';
    fileInput.style.display = 'none';
    
    uploadArea.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            handleFileUpload(file);
        }
    });
    
    // Drag and drop
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', function() {
        this.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');
        
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('audio/')) {
            handleFileUpload(file);
        } else {
            showMessage('Lütfen bir ses dosyası seçin!', 'error');
        }
    });
    
    // Form submit
    document.querySelector('.upload-form')?.addEventListener('submit', function(e) {
        e.preventDefault();
        uploadSong();
    });
}

function handleFileUpload(file) {
    // Dosya boyutu kontrolü (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
        showMessage('Dosya boyutu 50MB\'dan küçük olmalı!', 'error');
        return;
    }
    
    // Dosya bilgilerini göster
    const uploadArea = document.querySelector('.upload-area');
    uploadArea.innerHTML = `
        <i class="fas fa-music"></i>
        <h3>${file.name}</h3>
        <p>${(file.size / (1024 * 1024)).toFixed(2)} MB • ${file.type}</p>
        <button class="upload-btn" onclick="uploadSong()">
            <i class="fas fa-upload"></i>
            Yüklemeyi Başlat
        </button>
    `;
    
    // Form alanlarını doldur (otomatik olarak)
    const fileName = file.name.replace(/\.[^/.]+$/, ""); // uzantıyı kaldır
    document.querySelector('#song-title').value = fileName;
}

function uploadSong() {
    const title = document.querySelector('#song-title').value;
    const artist = document.querySelector('#song-artist').value;
    const album = document.querySelector('#song-album').value;
    const genre = document.querySelector('#song-genre').value;
    
    if (!title || !artist) {
        showMessage('Şarkı adı ve sanatçı alanları zorunludur!', 'error');
        return;
    }
    
    // Yükleme simülasyonu
    const progressFill = document.querySelector('.progress-fill-full');
    const progressText = document.querySelector('.progress-info span');
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 10;
        if (progress > 100) {
            progress = 100;
            clearInterval(interval);
            
            // Başarı mesajı
            showMessage('🎵 Şarkı başarıyla yüklendi!', 'success');
            
            // 3 saniye sonra dashboard'a yönlendir
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 3000);
        }
        
        progressFill.style.width = `${progress}%`;
        progressText.textContent = `${Math.round(progress)}%`;
    }, 200);
}

// ===== YARDIMCI FONKSİYONLAR =====
function showMessage(text, type = 'info') {
    // Mevcut mesajları temizle
    const existingMessages = document.querySelectorAll('.custom-message');
    existingMessages.forEach(msg => msg.remove());
    
    // Yeni mesaj oluştur
    const message = document.createElement('div');
    message.className = `custom-message ${type}`;
    message.innerHTML = `
        <div class="message-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${text}</span>
        </div>
        <button onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Stil ekle
    const style = document.createElement('style');
    style.textContent = `
        .custom-message {
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : '#f44336'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            min-width: 300px;
            max-width: 400px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        }
        
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        .message-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .custom-message i:first-child {
            font-size: 1.2rem;
        }
        
        .custom-message button {
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            opacity: 0.7;
            transition: opacity 0.3s;
        }
        
        .custom-message button:hover {
            opacity: 1;
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(message);
    
    // 5 saniye sonra otomatik kaldır
    setTimeout(() => {
        if (message.parentElement) {
            message.remove();
        }
    }, 5000);
}

function getRandomColor() {
    const colors = ['#1DB954', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    return colors[Math.floor(Math.random() * colors.length)];
}

function loadUserData() {
    const userData = localStorage.getItem('bemo12_current_user');
    if (userData) {
        currentUser = JSON.parse(userData);
    }
}

// ===== GLOBAL FONKSİYONLAR =====
window.verifyRobot = verifyRobot;
window.logoutUser = logoutUser;
window.playSong = playSong;