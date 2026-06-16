 // ==========================================
        // 1. TÍNH NĂNG ĐỔI MÀU NỀN MASTER (Luxury Theme Switcher)
        // ==========================================
        const luxuryThemes = [
            '#0a0a0a', // Đen Onyx nguyên bản
            '#240004', // Đỏ Ruby Hoàng gia độc bản
            '#001a14', // Xanh Ngọc Lục Bảo đêm thanh lịch
            '#12001a'  // Tím Thạch Anh cung đình huyền bí
        ];
        let currentThemeIndex = 0;

        document.getElementById('changeColorBtn').addEventListener('click', function() {
            currentThemeIndex = (currentThemeIndex + 1) % luxuryThemes.length;
            document.body.style.backgroundColor = luxuryThemes[currentThemeIndex];
            
            // Đổi nhẹ màu nền của các hộp thoại câu chuyện để ăn khớp
            const brandSection = document.querySelector('.brand-story-section');
            if(brandSection) {
                brandSection.style.backgroundColor = luxuryThemes[currentThemeIndex];
            }
        });

        // ==========================================
        // 2. CON TRỎ CHUỘT HOÀNG GIA (Custom Cursor)
        // ==========================================
        const cursor = document.getElementById('cursor');
        const glow = document.getElementById('cursor-glow');

        window.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
            setTimeout(() => {
                glow.style.left = e.clientX + 'px';
                glow.style.top = e.clientY + 'px';
            }, 50);
        });

        // Hiệu ứng Hover con trỏ chuột
        function applyCursorHover() {
            document.querySelectorAll('a, button, .suggest-btn, .chat-trigger').forEach(item => {
                item.addEventListener('mouseenter', () => {
                    cursor.style.transform = 'translate(-50%, -50%) scale(2)';
                    glow.style.background = 'rgba(214, 175, 55, 0.2)';
                });
                item.addEventListener('mouseleave', () => {
                    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
                    glow.style.background = 'transparent';
                });
            });
        }
        applyCursorHover();

        // ==========================================
        // 3. SỬA LỖI SPA AJAX CHUYỂN TRANG (Truyền explicit event và chặn redirect mặc định)
        // ==========================================
        function loadPage(e, pageUrl) {
            if (e) e.preventDefault(); // CHỐNG LỖI ĐĂNG NHẬP: Dừng hành vi redirect mặc định của thẻ <a>

            // Chỉ đổi trạng thái active nếu click bên trong thanh điều hướng <nav>
            if (e && e.target.closest('nav')) {
                document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
                e.target.classList.add('active');
            }

            // Nếu nhấn trang chủ thì tải lại giao diện trực tiếp thay vì fetch nếu chưa có tệp rời
            if(pageUrl === 'trangchu.html') {
                window.location.reload(); 
                return;
            }

            fetch(pageUrl)
                .then(response => response.text())
                .then(html => {
                    document.getElementById('page-content').innerHTML = html;
                    window.scrollTo(0, 0);
                    reveal(); // Kích hoạt lại hiệu ứng cuộn trang mới
                    applyCursorHover(); // Gán lại sự kiện con trỏ cho trang mới nạp
                })
                .catch(err => console.log('Lỗi tải trang:', err));
        }

        // ==========================================
        // 4. HIỆU ỨNG CHẠY SỐ (Counter) & HIỆN DẦN (Reveal)
        // ==========================================
        $(document).ready(function() {
            $('.counter-number').each(function() {
                var $this = $(this);
                var countTo = $this.attr('data-count');
                $({ countNum: $this.text() }).animate({ countNum: countTo }, {
                    duration: 2500,
                    easing: 'swing',
                    step: function() {
                        $this.text(Math.floor(this.countNum).toLocaleString('en-US'));
                    },
                    complete: function() {
                        $this.text(this.countNum.replace(/\B(?=(\d{3})+(?!\d))/g, ","));
                    }
                });
            });
        });

        window.addEventListener('scroll', function() {
            const header = document.getElementById('main-header');
            if (window.scrollY > 50) { header.classList.add('scrolled'); } 
            else { header.classList.remove('scrolled'); }
        });

        window.addEventListener('scroll', reveal);
        function reveal() {
            var reveals = document.querySelectorAll('.reveal');
            for (var i = 0; i < reveals.length; i++) {
                var windowHeight = window.innerHeight;
                var elementTop = reveals[i].getBoundingClientRect().top;
                if (elementTop < windowHeight - 150) {
                    reveals[i].classList.add('active');
                }
            }
        }
        reveal();

        // ==========================================
        // 5. TRỢ LÝ SỐ CHATBOX
        // ==========================================
        function toggleChat() { document.getElementById('chatBox').classList.toggle('open'); }
        
        function sendMessage() {
            const input = document.getElementById('chatInput');
            const text = input.value.trim();
            if(!text) return;

            appendMsg(text, 'user');
            input.value = '';

            setTimeout(() => {
                let reply = "Cảm ơn Quý khách. Chuyên viên tư vấn cấp cao của Laniere de Lan sẽ liên hệ lại ngay qua số điện thoại hoặc email đăng ký trong vòng 5 phút.";
                if(text.toLowerCase().includes('xe')) {
                    reply = "Laniere de Lan hiện sẵn có các dòng siêu xe thể thao giới hạn và SUV Bespoke. Quý khách có thể xem chi tiết tại mục 'Sản Phẩm'.";
                }
                appendMsg(reply, 'bot');
            }, 1000);
        }

        function askPreset(presetText) {
            appendMsg(presetText, 'user');
            setTimeout(() => {
                appendMsg("Yêu cầu '" + presetText + "' của Quý khách đã được tiếp nhận ưu tiên. Hệ thống đang kết nối tới Giám đốc phòng Trải nghiệm khách hàng.", 'bot');
            }, 800);
        }

        function appendMsg(text, sender) {
            const container = document.getElementById('chatMessages');
            const div = document.createElement('div');
            div.className = `msg ${sender}`;
            div.innerText = text;
            container.appendChild(div);
            container.scrollTop = container.scrollHeight;
            applyCursorHover();
        }

        // Kiểm tra User đăng nhập từ localStorage
        document.addEventListener("DOMContentLoaded", function() {
            const user = JSON.parse(localStorage.getItem("currentUser"));
            const authSection = document.getElementById("auth-section");
            if(user && authSection) {
                authSection.innerHTML = `<span style="color:#D4AF37; margin-right:15px; font-size:18px; font-weight:700;">Chào, ${user.name}</span><a href="#" onclick="logout()">Đăng Xuất</a>`;
            }
        });
        function logout() { localStorage.removeItem("currentUser"); window.location.reload(); }