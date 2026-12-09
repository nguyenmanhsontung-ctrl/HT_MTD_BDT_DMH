
        // Initialize PDF.js worker
        if (typeof pdfjsLib !== 'undefined') {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
        
        // Global State
        let appState = {
            generalInfo: {},
            matrixData: {
                topics: []
            },
            specificationData: {
                rows: []
            },
            uploadedFiles: [],
            materialsData: {},  // New: organized by topic/content
            materialIndex: {}   // NEW: Fast lookup index for materials
        };
        
        // Load state from localStorage on init
        function loadState() {
            const saved = localStorage.getItem('cv7991AppState');
            if (saved) {
                try {
                    appState = JSON.parse(saved);
                    restoreUI();
                } catch (e) {
                    console.error('Error loading state:', e);
                }
            }
        }
        
        // Save state to localStorage
        function saveState() {
            localStorage.setItem('cv7991AppState', JSON.stringify(appState));
        }
        
        // Restore UI from saved state
        function restoreUI() {
            // Restore general info
            if (appState.generalInfo) {
                const fields = ['soDucdao', 'truong', 'tenGiaoVien', 'monHoc', 'khoiLop', 'namHoc', 'thoiGian', 'kyKiemTra', 'hocKy'];
                const signaturePreview = document.getElementById('signatureUploadPreview');
                if (appState.generalInfo.signatureData) {
                    signaturePreview.innerHTML = `<img src="${appState.generalInfo.signatureData}" alt="Ảnh chữ ký đã tải lên">`;
                }
                fields.forEach(field => {
                    const el = document.getElementById(field);
                    if (el && appState.generalInfo[field]) {
                        el.value = appState.generalInfo[field];
                    }
                });
                if (Object.keys(appState.generalInfo).length > 0) {
                    showGeneralSummary();
                }
            }
            
            // Restore matrix from the main state, with a dedicated backup for safety.
            if (appState.matrixData && Array.isArray(appState.matrixData.topics)) {
                if (appState.matrixData.topics.length === 0) {
                    try {
                        const savedMatrix = JSON.parse(localStorage.getItem('cv7991SavedMatrix') || 'null');
                        if (savedMatrix && Array.isArray(savedMatrix.topics) && savedMatrix.topics.length > 0) {
                            appState.matrixData = savedMatrix;
                        }
                    } catch (error) { /* giữ trạng thái hiện tại nếu bản sao lưu lỗi */ }
                }
                renderMatrix();
            }
            
            // Restore specification
            if (appState.specificationData && appState.specificationData.rows) {
                renderSpecification();
            }
            
            // Restore material files list
            if (appState.uploadedFiles) {
                // Legacy support - no longer rendering
            }
            
            // Restore materials organized by topic/content
            if (appState.materialsData && Object.keys(appState.materialsData).length > 0) {
                renderMaterialsStructure();
            }
        }
        
        // Show toast notification
        function showToast(message, type = 'info') {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            toast.className = `custom-toast ${type}`;
            
            const icons = {
                success: 'bi-check-circle-fill text-success',
                error: 'bi-x-circle-fill text-danger',
                info: 'bi-info-circle-fill text-primary'
            };
            
            toast.innerHTML = `
                <i class="bi ${icons[type]} fs-5"></i>
                <span>${message}</span>
            `;
            
            container.appendChild(toast);
            
            setTimeout(() => {
                toast.style.animation = 'slideIn 0.3s ease reverse';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }
        
        // Show/Hide loading spinner
        function showLoading(show) {
            const spinner = document.getElementById('loadingSpinner');
            if (show) {
                spinner.classList.add('show');
            } else {
                spinner.classList.remove('show');
            }
        }
        
        // Navigation
        function showSection(sectionId) {
            // Hide all sections
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            
            // Show selected section
            const section = document.getElementById(`section${sectionId.charAt(0).toUpperCase() + sectionId.slice(1)}`);
            if (section) {
                section.classList.add('active');
            }
            
            // Update nav
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
                if (link.dataset.section === sectionId) {
                    link.classList.add('active');
                }
            });
            
            // Update export preview if on export section
            if (sectionId === 'export') {
                updateExportPreview();
            }
        }
        
        // ==================== GENERAL INFO MODULE ====================
        
        document.getElementById('chuKyGiaoVien').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            if (!file.type.startsWith('image/')) {
                showToast('Vui lòng chọn tệp ảnh chữ ký', 'error');
                e.target.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = event => {
                appState.generalInfo.signatureData = event.target.result;
                document.getElementById('signatureUploadPreview').innerHTML = `<img src="${event.target.result}" alt="Ảnh chữ ký đã tải lên">`;
                saveState();
                showToast('Đã tải ảnh chữ ký giáo viên', 'success');
            };
            reader.readAsDataURL(file);
        });

        document.getElementById('generalInfoForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const previousSignature = appState.generalInfo.signatureData || '';
            appState.generalInfo = {
                signatureData: previousSignature,
                soDucdao: document.getElementById('soDucdao').value,
                truong: document.getElementById('truong').value,
                tenGiaoVien: document.getElementById('tenGiaoVien').value,
                monHoc: document.getElementById('monHoc').value,
                khoiLop: document.getElementById('khoiLop').value,
                namHoc: document.getElementById('namHoc').value,
                thoiGian: document.getElementById('thoiGian').value,
                kyKiemTra: document.getElementById('kyKiemTra').value,
                hocKy: document.getElementById('hocKy').value
            };
            
            saveState();
            showGeneralSummary();
            if (appState.matrixData.topics.length > 0) renderMatrix();
            showToast('Đã lưu thông tin chung thành công!', 'success');
        });
        
        function showGeneralSummary() {
            const info = appState.generalInfo;
            const summaryDiv = document.getElementById('generalSummary');
            const contentDiv = document.getElementById('summaryContent');
            
            contentDiv.innerHTML = `
                <div class="row">
                    <div class="col-md-6">
                        <p><strong>Sở GD&ĐT:</strong> ${info.soDucdao || '-'}</p>
                        <p><strong>Trường:</strong> ${info.truong || '-'}</p>
                        <p><strong>Giáo viên:</strong> ${info.tenGiaoVien || '-'}</p>
                        <p><strong>Môn học:</strong> ${info.monHoc || '-'}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Khối lớp:</strong> ${info.khoiLop || '-'}</p>
                        <p><strong>Năm học:</strong> ${info.namHoc || '-'}</p>
                        <p><strong>Kỳ kiểm tra:</strong> ${info.kyKiemTra || '-'}</p>
                        <p><strong>Thời gian:</strong> ${info.thoiGian || '-'} phút</p>
                    </div>
                </div>
            `;
            
            summaryDiv.style.display = 'block';
        }
        
        function clearGeneralInfo() {
            document.getElementById('generalInfoForm').reset();
            appState.generalInfo = {};
            document.getElementById('generalSummary').style.display = 'none';
            saveState();
            showToast('Đã xóa form thông tin', 'info');
        }

        // ==================== TEMPLATE MANAGEMENT ====================
        function getSavedTemplates() {
            try { return JSON.parse(localStorage.getItem('cv7991Templates') || '[]'); }
            catch (error) { return []; }
        }

        function renderTemplateOptions() {
            const select = document.getElementById('templateSelect');
            if (!select) return;
            const current = select.value;
            const templates = getSavedTemplates();
            select.innerHTML = '<option value="">-- Chọn mẫu để tiếp tục --</option>';
            templates.forEach(template => {
                const option = document.createElement('option');
                option.value = template.id;
                option.textContent = `${template.name} · ${template.updatedAt ? new Date(template.updatedAt).toLocaleDateString('vi-VN') : ''}`;
                select.appendChild(option);
            });
            if (templates.some(template => template.id === current)) select.value = current;
            const status = document.getElementById('templateStatus');
            if (status) status.textContent = templates.length ? `${templates.length} mẫu đã lưu` : 'Chưa có mẫu nào.';
        }

        function saveCurrentTemplate() {
            const nameInput = document.getElementById('templateName');
            const name = nameInput.value.trim();
            if (!name) { showToast('Vui lòng nhập tên mẫu trước khi lưu', 'error'); nameInput.focus(); return; }
            const templates = getSavedTemplates();
            const snapshot = JSON.parse(JSON.stringify(appState));
            const existing = templates.find(template => template.name.toLowerCase() === name.toLowerCase());
            const template = { id: existing ? existing.id : `template_${Date.now()}`, name, updatedAt: new Date().toISOString(), state: snapshot };
            if (existing) templates[templates.indexOf(existing)] = template; else templates.push(template);
            localStorage.setItem('cv7991Templates', JSON.stringify(templates));
            renderTemplateOptions();
            document.getElementById('templateSelect').value = template.id;
            showToast(existing ? `Đã cập nhật mẫu “${name}”` : `Đã lưu mẫu “${name}”`, 'success');
        }

        function loadSelectedTemplate() {
            const id = document.getElementById('templateSelect').value;
            const template = getSavedTemplates().find(item => item.id === id);
            if (!template) { showToast('Vui lòng chọn một mẫu để mở', 'error'); return; }
            appState = JSON.parse(JSON.stringify(template.state));
            restoreUI();
            renderQuestions();
            renderReviewOutline();
            renderProjectsList();
            calculateMatrix();
            saveState();
            showSection('general');
            showToast(`Đã mở mẫu “${template.name}”. Bạn có thể tiếp tục chỉnh sửa`, 'success');
        }

        function getSystemExportPayload() {
            return {
                format: 'CV7991_SYSTEM_FILE',
                version: 1,
                exportedAt: new Date().toISOString(),
                appName: 'Hệ Thống Tạo Đề Kiểm Tra Theo CV 7991/BGDĐT',
                state: JSON.parse(JSON.stringify(appState))
            };
        }

        function abbreviateExamPeriod(value) {
            const text = String(value || '').toLowerCase();
            if (text.includes('giữa kỳ ii')) return 'GK2';
            if (text.includes('cuối kỳ ii')) return 'CK2';
            if (text.includes('giữa kỳ i')) return 'GK1';
            if (text.includes('cuối kỳ i')) return 'CK1';
            if (text.includes('thường xuyên')) return 'TX';
            if (text.includes('định kỳ')) return 'DK';
            return 'DeKiemTra';
        }

        function getSuggestedSystemFileName() {
            const info = appState.generalInfo || {};
            const clean = value => String(value || '')
                .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                .replace(/đ/g, 'd').replace(/Đ/g, 'D')
                .replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
            return [
                abbreviateExamPeriod(info.kyKiemTra),
                clean(info.monHoc) || 'Mon',
                clean(info.khoiLop) ? `Lop${clean(info.khoiLop)}` : 'Lop',
                clean(info.tenGiaoVien) || 'GiaoVien'
            ].join('_');
        }

        async function exportSystemFile() {
            const exportButton = document.querySelector('button[onclick="exportSystemFile()"]');
            const nameInput = document.getElementById('systemFileName');
            const status = document.getElementById('templateStatus');
            if (exportButton) exportButton.disabled = true;
            try {
                const rawName = (nameInput?.value || getSuggestedSystemFileName()).trim();
                const safeName = rawName
                    .replace(/[\\/:*?"<>|]/g, '_')
                    .replace(/\\.cv7991$/i, '')
                    .trim() || 'CV7991_DuLieuHeThong';
                const fileName = `${safeName}.cv7991`;
                const json = JSON.stringify(getSystemExportPayload(), null, 2);
                const blob = new Blob([json], { type: 'application/json;charset=utf-8' });

                const isIframe = window.self !== window.top;
                if (!isIframe && window.isSecureContext && typeof window.showSaveFilePicker === 'function') {
                    try {
                        const handle = await window.showSaveFilePicker({
                            suggestedName: fileName,
                            types: [{
                                description: 'File hệ thống CV 7991 (.cv7991, .json)',
                                accept: { 'application/json': ['.cv7991', '.json'] }
                            }]
                        });
                        const writable = await handle.createWritable();
                        await writable.write(blob);
                        await writable.close();
                        if (status) status.innerHTML = `<span class="text-success"><i class="bi bi-check-circle me-1"></i>Đã lưu <strong>${fileName}</strong> thành công tại vị trí bạn đã chọn.</span>`;
                        showToast(`Đã lưu ${fileName} thành công.`, 'success');
                        return;
                    } catch (pickerErr) {
                        if (pickerErr && pickerErr.name === 'AbortError') {
                            showToast('Bạn đã hủy thao tác lưu file.', 'info');
                            return;
                        }
                        console.warn('showSaveFilePicker blocked or failed in frame, falling back to download:', pickerErr);
                    }
                }

                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = fileName;
                link.setAttribute('download', fileName);
                link.style.position = 'fixed';
                link.style.left = '-9999px';
                document.body.appendChild(link);
                link.click();
                setTimeout(() => {
                    URL.revokeObjectURL(url);
                    link.remove();
                }, 3000);
                if (status) status.innerHTML = `<span class="text-success"><i class="bi bi-download me-1"></i>Đã tải về <strong>${fileName}</strong>. Hãy kiểm tra thư mục Tải xuống (Downloads) của máy tính.</span>`;
                showToast(`Đã tải về ${fileName}. Dữ liệu đã được lưu an toàn!`, 'success');
            } catch (error) {
                if (error && error.name === 'AbortError') {
                    showToast('Bạn đã hủy thao tác lưu file.', 'info');
                } else {
                    showToast('Không thể lưu file hệ thống: ' + (error.message || 'Lỗi không xác định'), 'error');
                }
            } finally {
                if (exportButton) exportButton.disabled = false;
            }
        }

        function normalizeImportedState(rawState) {
            const defaults = {
                generalInfo: {},
                matrixData: { topics: [] },
                specificationData: { rows: [] },
                uploadedFiles: [],
                materialsData: {},
                materialIndex: {},
                generalMaterials: [],
                questionData: [],
                reviewData: {},
                projects: []
            };
            const incoming = rawState && typeof rawState === 'object' ? rawState : {};
            return {
                ...defaults,
                ...incoming,
                generalInfo: incoming.generalInfo || {},
                matrixData: { topics: [], ...(incoming.matrixData || {}) },
                specificationData: { rows: [], ...(incoming.specificationData || {}) },
                materialsData: incoming.materialsData || {},
                materialIndex: incoming.materialIndex || {},
                generalMaterials: Array.isArray(incoming.generalMaterials) ? incoming.generalMaterials : [],
                questionData: Array.isArray(incoming.questionData) ? incoming.questionData : [],
                reviewData: incoming.reviewData || {},
                projects: Array.isArray(incoming.projects) ? incoming.projects : []
            };
        }

        function applyImportedSystemFile(file) {
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const payload = JSON.parse(reader.result);
                    const importedState = payload && payload.format === 'CV7991_SYSTEM_FILE' ? payload.state : payload;
                    if (!importedState || typeof importedState !== 'object' || !importedState.matrixData) {
                        throw new Error('Định dạng file không hợp lệ');
                    }
                    appState = normalizeImportedState(importedState);
                    saveState();
                    restoreUI();
                    renderQuestions();
                    renderReviewOutline();
                    renderProjectsList();
                    renderGeneralMaterials();
                    calculateMatrix();
                    updateExportPreview();
                    showSection('general');
                    showToast('Đã nạp file hệ thống và khôi phục toàn bộ nội dung, chỉ số thành công.', 'success');
                } catch (error) {
                    showToast('Không thể nạp file hệ thống: ' + error.message, 'error');
                } finally {
                    document.getElementById('systemFileInput').value = '';
                }
            };
            reader.onerror = () => showToast('Không thể đọc file hệ thống.', 'error');
            reader.readAsText(file, 'UTF-8');
        }

        function deleteSelectedTemplate() {
            const select = document.getElementById('templateSelect');
            const id = select.value;
            if (!id) { showToast('Vui lòng chọn mẫu cần xóa', 'error'); return; }
            const template = getSavedTemplates().find(item => item.id === id);
            const remaining = getSavedTemplates().filter(item => item.id !== id);
            localStorage.setItem('cv7991Templates', JSON.stringify(remaining));
            renderTemplateOptions();
            showToast(`Đã xóa mẫu “${template ? template.name : ''}”`, 'info');
        }
        
        // ==================== MATRIX BUILDER MODULE ====================
        
        // Danh mục Chủ đề/Nội dung lấy từ Phụ lục I lớp 10 (Tin học ứng dụng - ICT)
        const curriculumCatalog = {
            '10': [
                { name: 'Chủ đề 1. Máy tính và xã hội tri thức', contents: ['Bài 1. Thông tin và xử lí thông tin', 'Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội', 'Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản', 'Bài 4. Hệ nhị phân và dữ liệu số nguyên', 'Bài 5. Dữ liệu logic', 'Bài 6. Dữ liệu âm thanh và hình ảnh', 'Bài 7. Thực hành sử dụng thiết bị số thông dụng'] },
                { name: 'Chủ đề 2. Mạng máy tính và Internet', contents: ['Bài 8. Mạng máy tính trong cuộc sống hiện đại', 'Bài 9. An toàn trên không gian mạng', 'Bài 10. Thực hành khai thác tài nguyên trên Internet'] },
                { name: 'Chủ đề 3. Đạo đức, pháp luật và văn hoá trong môi trường số', contents: ['Bài 11. Ứng xử trên môi trường số. Nghĩa vụ tôn trọng bản quyền'] },
                { name: 'Chủ đề 4ICT. Ứng dụng Tin học', contents: ['Bài 12. Phần mềm thiết kế đồ họa', 'Bài 13. Bổ sung các đối tượng đồ họa', 'Bài 14. Làm việc với đối tượng đường và văn bản', 'Bài 15. Hoàn thiện hình ảnh đồ họa'] },
                { name: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính', contents: ['Bài 16. Ngôn ngữ lập trình bậc cao và Python', 'Bài 17. Biến và lệnh gán', 'Bài 18. Các lệnh vào ra đơn giản', 'Bài 19. Câu lệnh rẽ nhánh if', 'Bài 20. Câu lệnh lặp For', 'Bài 21. Câu lệnh lặp While', 'Bài 22. Kiểu dữ liệu danh sách', 'Bài 23. Một số lệnh làm việc với dữ liệu danh sách', 'Bài 24. Xâu kí tự', 'Bài 25. Một số lệnh làm việc với xâu kí tự', 'Bài 26. Hàm trong Python', 'Bài 27. Tham số của hàm', 'Bài 28. Phạm vi của biến', 'Bài 29. Nhận biết lỗi chương trình', 'Bài 30. Kiểm thử và gỡ lỗi chương trình', 'Bài 31. Thực hành viết chương trình đơn giản', 'Bài 32. Ôn tập lập trình Python'] },
                { name: 'Chủ đề 6. Hướng nghiệp với Tin học', contents: ['Bài 33. Nghề thiết kế đồ họa máy tính', 'Bài 34. Nghề phát triển phần mềm'] }
            ],
            '11': [
                { name: 'Chủ đề 1. Máy tính và xã hội tri thức', contents: ['Bài 1. Hệ điều hành', 'Bài 2. Thực hành sử dụng hệ điều hành', 'Bài 3. Phần mềm nguồn mở và phần mềm chạy trên Internet', 'Bài 4. Bên trong máy tính', 'Bài 5. Kết nối máy tính với các thiết bị số'] },
                { name: 'Chủ đề 2. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin', contents: ['Bài 6. Lưu trữ và chia sẻ tệp tin trên Internet', 'Bài 7. Thực hành tìm kiếm thông tin trên Internet', 'Bài 8. Thực hành nâng cao sử dụng thư điện tử và mạng xã hội'] },
                { name: 'Chủ đề 3. Đạo đức, pháp luật và văn hóa trong môi trường số', contents: ['Bài 9. Giao tiếp an toàn trên Internet'] },
                { name: 'Chủ đề 4. Giới thiệu các hệ cơ sở dữ liệu', contents: ['Bài 10. Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí', 'Bài 11. Cơ sở dữ liệu', 'Bài 12. Hệ quản trị cơ sở dữ liệu và hệ cơ sở dữ liệu', 'Bài 13. Cơ sở dữ liệu quan hệ', 'Bài 14. SQL - Ngôn ngữ truy vấn có cấu trúc', 'Bài 15. Bảo mật và an toàn hệ cơ sở dữ liệu'] },
                { name: 'Chủ đề 5. Hướng nghiệp với Tin học', contents: ['Bài 16. Công việc quản trị cơ sở dữ liệu'] },
                { name: 'Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu', contents: ['Bài 17. Quản trị cơ sở dữ liệu trên máy tính', 'Bài 18. Thực hành xác định cấu trúc bảng và các trường khóa', 'Bài 19. Thực hành tạo lập cơ sở dữ liệu và các bảng', 'Bài 20. Thực hành tạo lập các bảng có khóa ngoài', 'Bài 21. Thực hành cập nhật và truy xuất dữ liệu các bảng', 'Bài 22. Thực hành cập nhật bảng dữ liệu có tham chiếu', 'Bài 23. Thực hành truy xuất dữ liệu qua liên kết các bảng', 'Bài 24. Thực hành sao lưu dữ liệu'] },
                { name: 'Chủ đề 7. Phần mềm chỉnh sửa ảnh và làm video', contents: ['Bài 25. Phần mềm chỉnh sửa ảnh', 'Bài 26. Công cụ tinh chỉnh màu sắc và công cụ chọn', 'Bài 27. Công cụ vẽ và một số ứng dụng', 'Bài 28. Tạo ảnh động', 'Bài 29. Khám phá phần mềm làm phim', 'Bài 30. Biên tập phim', 'Bài 31. Thực hành tạo phim hoạt hình'] },
                { name: 'Chuyên đề 1. Thực hành sử dụng phần mềm vẽ trang trí', contents: ['Bài 1. Giới thiệu phần mềm trang trí', 'Bài 2. Làm việc với đối tượng hình khối', 'Bài 3. Làm việc với đối tượng đường', 'Bài 4. Chỉnh sửa, ghép nối, kết nối các đối tượng đồ họa', 'Bài 5. Thiết kế sản phẩm trang trí hoàn chỉnh'] },
                { name: 'Chuyên đề 2. Thực hành sử dụng phần mềm làm phim hoạt hình', contents: ['Bài 6. Làm quen với phần mềm làm phim hoạt hình', 'Bài 7. Thiết kế nhân vật hoạt hình', 'Bài 8. Thực hành sản xuất phim hoạt hình', 'Bài 9. Tạo ra các nguồn dữ liệu khác nhau cho phim hoạt hình', 'Bài 10. Ra mắt phim hoạt hình của em'] },
                { name: 'Chuyên đề 3. Thực hành sử dụng phần mềm chỉnh sửa ảnh', contents: ['Bài 11. Thao tác với các lớp ảnh', 'Bài 12. Tạo ảnh động', 'Bài 13. Điều chỉnh thời gian trễ và tạo chữ động', 'Bài 14. Tạo hiệu ứng cho ảnh động', 'Bài 15. Thực hành biên tập ảnh động'] }
            ],
            '12': [
                { name: 'Chủ đề 1. Máy tính và xã hội tri thức', contents: ['Bài 1. Làm quen với Trí tuệ nhân tạo', 'Bài 2. Trí tuệ nhân tạo trong khoa học và đời sống'] },
                { name: 'Chủ đề 2. Mạng máy tính và Internet', contents: ['Bài 3. Một số thiết bị mạng thông dụng', 'Bài 4. Giao thức mạng', 'Bài 5. Thực hành chia sẻ tài nguyên trên mạng'] },
                { name: 'Chủ đề 3. Đạo đức, pháp luật và văn hóa trong môi trường số', contents: ['Bài 6. Giao tiếp và ứng xử trong không gian mạng'] },
                { name: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính', contents: ['Bài 7. HTML và cấu trúc trang web', 'Bài 8. Định dạng văn bản', 'Bài 9. Tạo danh sách, bảng', 'Bài 10. Tạo liên kết', 'Bài 11. Chèn tệp tin đa phương tiện và khung nội tuyến vào trang web', 'Bài 12. Tạo biểu mẫu', 'Bài 13. Khái niệm, vai trò của CSS', 'Bài 14. Định dạng văn bản bằng CSS', 'Bài 15. Tạo màu cho chữ và nền', 'Bài 16. Định dạng khung', 'Bài 17. Các mức ưu tiên của bộ chọn', 'Bài 18. Thực hành tổng hợp thiết kế trang web'] },
                { name: 'Chủ đề 5. Hướng nghiệp với Tin học', contents: ['Bài 19. Dịch vụ sửa chữa và bảo trì máy tính', 'Bài 20. Nhóm nghề quản trị thuộc ngành Công nghệ thông tin', 'Bài 21. Hội thảo hướng nghiệp'] },
                { name: 'Chủ đề 6. Máy tính và xã hội tri thức', contents: ['Bài 22. Thực hành kết nối các thiết bị số'] },
                { name: 'Chủ đề 7. Ứng dụng Tin học', contents: ['Bài 23. Chuẩn bị xây dựng trang web', 'Bài 24. Xây dựng phần đầu trang web', 'Bài 25. Xây dựng phần thân và chân trang web', 'Bài 26. Liên kết và thanh điều hướng', 'Bài 27. Biểu mẫu trên trang web', 'Bài 28. Thực hành tổng hợp'] },
                { name: 'Chuyên đề 1. Thực hành sử dụng phần mềm quản lý dự án', contents: ['Bài 1. Quản lí dự án và phần mềm quản lí dự án', 'Bài 2. Thiết lập tiến độ dự án', 'Bài 3. Phân bổ nhân lực và kinh phí dự án', 'Bài 4. Quản lí tiến độ dự án', 'Bài 5. Tăng năng suất làm việc với phần mềm quản lí dự án'] },
                { name: 'Chuyên đề 2. Thực hành cài đặt, gỡ bỏ phần mềm và bảo vệ dữ liệu', contents: ['Bài 6. Cài đặt và gỡ bỏ phần mềm', 'Bài 7. Cài đặt hệ điều hành máy tính', 'Bài 8. Bảo đảm an toàn dữ liệu', 'Bài 9. Thực hành bảo vệ dữ liệu'] },
                { name: 'Chuyên đề 3. Thực hành phân tích dữ liệu với phần mềm bảng tính', contents: ['Bài 10. Tính xác suất và chọn số liệu ngẫu nhiên', 'Bài 11. Xác định các đặc trưng đo xu thế trung tâm và độ phân tán dữ liệu', 'Bài 12. Mô tả số liệu bằng PivotTable', 'Bài 13. Mô tả thống kê bằng biểu đồ', 'Bài 14. Phân tích tương quan', 'Bài 15. Kiểm định giả thuyết thống kê'] }
            ]
        };

        function getCurriculumCatalog() {
            const grade = appState.generalInfo && appState.generalInfo.khoiLop;
            return curriculumCatalog[grade] || curriculumCatalog['10'];
        }

        function topicOptions(selected) {
            return getCurriculumCatalog().map(item => `<option value="${item.name.replace(/"/g, '&quot;')}" ${item.name === selected ? 'selected' : ''}>${item.name}</option>`).join('');
        }

        function contentOptions(topicName, selected) {
            const topic = getCurriculumCatalog().find(item => item.name === topicName);
            const contents = topic ? topic.contents : [];
            return contents.map(item => `<option value="${item.replace(/"/g, '&quot;')}" ${item === selected ? 'selected' : ''}>${item}</option>`).join('');
        }

        function handleTopicSelection(topicId, value) {
            updateTopicName(topicId, value);
            const topic = appState.matrixData.topics.find(t => t.id === topicId);
            if (topic) {
                topic.contents.forEach((content, index) => {
                    if (!content.name || content.name.startsWith('Nội dung')) content.name = getCurriculumCatalog().find(item => item.name === value)?.contents[index] || content.name;
                });
                saveState();
                renderMatrix();
                calculateMatrix();
            }
        }

        function handleContentSelection(topicId, contentId, value) {
            updateContentName(topicId, contentId, value);
        }

        let topicCounter = 0;
        
        function addTopic() {
            topicCounter++;
            const topicId = `topic_${Date.now()}`;
            
            const newTopic = {
                id: topicId,
                name: getCurriculumCatalog()[0]?.name || `Chủ đề ${topicCounter}`,
                contents: [{
                    id: `content_${Date.now()}`,
                    name: getCurriculumCatalog()[0]?.contents[0] || 'Nội dung 1',
                    values: {
                        mc1: 0, mc2: 0, mc3: 0,
                        tf1: 0, tf2: 0, tf3: 0,
                        sa1: 0, sa2: 0, sa3: 0,
                        e1: 0, e2: 0, e3: 0
                    }
                }]
            };
            
            appState.matrixData.topics.push(newTopic);
            renderMatrix();
            calculateMatrix();
            showToast('Đã thêm chủ đề mới', 'success');
        }
        
        function addContent(topicId) {
            const topic = appState.matrixData.topics.find(t => t.id === topicId);
            if (topic) {
                topic.contents.push({
                    id: `content_${Date.now()}`,
                    name: getCurriculumCatalog().find(item => item.name === topic.name)?.contents[topic.contents.length] || `Nội dung ${topic.contents.length + 1}`,
                    values: {
                        mc1: 0, mc2: 0, mc3: 0,
                        tf1: 0, tf2: 0, tf3: 0,
                        sa1: 0, sa2: 0, sa3: 0,
                        e1: 0, e2: 0, e3: 0
                    }
                });
                renderMatrix();
                calculateMatrix();
                showToast('Đã thêm nội dung kiến thức', 'success');
            }
        }
        
        function deleteTopic(topicId) {
            appState.matrixData.topics = appState.matrixData.topics.filter(t => t.id !== topicId);
            renderMatrix();
            calculateMatrix();
            showToast('Đã xóa chủ đề', 'info');
        }
        
        function deleteContent(topicId, contentId) {
            const topic = appState.matrixData.topics.find(t => t.id === topicId);
            if (topic && topic.contents.length > 1) {
                topic.contents = topic.contents.filter(c => c.id !== contentId);
                renderMatrix();
                calculateMatrix();
                showToast('Đã xóa nội dung kiến thức', 'info');
            } else {
                showToast('Mỗi chủ đề cần ít nhất 1 nội dung kiến thức', 'error');
            }
        }
        
        function renderMatrix() {
            const tbody = document.getElementById('matrixBody');
            tbody.innerHTML = '';
            
            appState.matrixData.topics.forEach((topic, topicIndex) => {
                topic.contents.forEach((content, contentIndex) => {
                    const contentRow = document.createElement('tr');
                    
                    // Show topic name and number only on first content row
                    if (contentIndex === 0) {
                        contentRow.className = 'topic-row';
                        contentRow.innerHTML = `
                            <td style="text-align: center; font-weight: 600; vertical-align: middle;" rowspan="${topic.contents.length}">
                                ${topicIndex + 1}
                            </td>
                            <td style="text-align: center; vertical-align: middle;" rowspan="${topic.contents.length}">
                                <select onchange="handleTopicSelection('${topic.id}', this.value)" aria-label="Chọn chủ đề" style="font-weight: 600; text-align: center; width: 100%; margin-bottom: 8px;">
                                    ${topicOptions(topic.name)}
                                </select>
                                <div style="margin-top: 8px;">
                                    <button class="btn btn-sm btn-outline-primary me-1" onclick="addContent('${topic.id}')" style="font-size: 0.75rem; padding: 4px 8px;">
                                        <i class="bi bi-plus-circle" style="font-size: 0.7rem;"></i> Thêm
                                    </button>
                                    <button class="btn btn-sm btn-outline-danger" onclick="deleteTopic('${topic.id}')" style="font-size: 0.75rem; padding: 4px 8px;">
                                        <i class="bi bi-trash" style="font-size: 0.7rem;"></i> Xóa
                                    </button>
                                </div>
                            </td>
                            ${createContentCells(topic.id, content)}
                        `;
                    } else {
                        // Subsequent content rows - no topic column
                        contentRow.innerHTML = `
                            ${createContentCells(topic.id, content)}
                        `;
                    }
                    tbody.appendChild(contentRow);
                });
            });
            
            updateStats();
        }
        
        function createContentCells(topicId, content) {
            const v = content.values;
            const rowTotal = Object.values(v).reduce((a, b) => a + (parseInt(b) || 0), 0);
            
            // Calculate subtotals by difficulty level
            const bietTotal = (parseInt(v.mc1) || 0) + (parseInt(v.tf1) || 0) + (parseInt(v.sa1) || 0) + (parseInt(v.e1) || 0);
            const hieuTotal = (parseInt(v.mc2) || 0) + (parseInt(v.tf2) || 0) + (parseInt(v.sa2) || 0) + (parseInt(v.e2) || 0);
            const vandungTotal = (parseInt(v.mc3) || 0) + (parseInt(v.tf3) || 0) + (parseInt(v.sa3) || 0) + (parseInt(v.e3) || 0);
            
            // Calculate score for this row: Tổng số câu hỏi × 0.25
            const rowScore = rowTotal * 0.25;
            // Calculate percentage: (Điểm × 100) / 10
            const rowPercent = rowScore > 0 ? (rowScore * 100 / 10).toFixed(1) : 0;
            
            return `
                <td style="min-width: 150px;">
                    <select onchange="handleContentSelection('${topicId}', '${content.id}', this.value)" aria-label="Chọn nội dung kiến thức" style="width: 100%;">
                            ${contentOptions(appState.matrixData.topics.find(t => t.id === topicId)?.name, content.name)}
                        </select>
                </td>
                <td><input type="number" min="0" value="${v.mc1}" onchange="updateValue('${topicId}', '${content.id}', 'mc1', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.mc2}" onchange="updateValue('${topicId}', '${content.id}', 'mc2', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.mc3}" onchange="updateValue('${topicId}', '${content.id}', 'mc3', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.tf1}" onchange="updateValue('${topicId}', '${content.id}', 'tf1', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.tf2}" onchange="updateValue('${topicId}', '${content.id}', 'tf2', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.tf3}" onchange="updateValue('${topicId}', '${content.id}', 'tf3', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.sa1}" onchange="updateValue('${topicId}', '${content.id}', 'sa1', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.sa2}" onchange="updateValue('${topicId}', '${content.id}', 'sa2', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.sa3}" onchange="updateValue('${topicId}', '${content.id}', 'sa3', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.e1}" onchange="updateValue('${topicId}', '${content.id}', 'e1', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.e2}" onchange="updateValue('${topicId}', '${content.id}', 'e2', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${v.e3}" onchange="updateValue('${topicId}', '${content.id}', 'e3', this.value)" style="width: 45px;"></td>
                <td style="text-align: center;"><strong>${rowTotal}</strong></td>
                <td style="text-align: center;">
                    <div style="font-size: 0.8rem;">
                        <strong>${rowScore.toFixed(2)}</strong><br>
                        <span class="text-muted" style="font-size: 0.7rem;">${rowPercent}%</span>
                    </div>
                </td>
                <td style="text-align: center;">
                    <div style="font-size: 0.75rem; line-height: 1.3;">
                        <span class="badge bg-info">B:${bietTotal}</span><br>
                        <span class="badge bg-warning">H:${hieuTotal}</span><br>
                        <span class="badge bg-success">V:${vandungTotal}</span>
                    </div>
                </td>
            `;
        }
        

        
        function updateTopicName(topicId, name) {
            const topic = appState.matrixData.topics.find(t => t.id === topicId);
            if (topic) {
                topic.name = name;
                saveState();
            }
        }
        
        function updateContentName(topicId, contentId, name) {
            const topic = appState.matrixData.topics.find(t => t.id === topicId);
            if (topic) {
                const content = topic.contents.find(c => c.id === contentId);
                if (content) {
                    content.name = name;
                    saveState();
                }
            }
        }
        
        function updateValue(topicId, contentId, field, value) {
            const topic = appState.matrixData.topics.find(t => t.id === topicId);
            if (topic) {
                const content = topic.contents.find(c => c.id === contentId);
                if (content) {
                    content.values[field] = parseInt(value) || 0;
                    calculateMatrix();
                    saveState();
                }
            }
        }
        
        function calculateMatrix() {
            // Initialize totals
            const totals = {
                mc1: 0, mc2: 0, mc3: 0,
                tf1: 0, tf2: 0, tf3: 0,
                sa1: 0, sa2: 0, sa3: 0,
                e1: 0, e2: 0, e3: 0
            };
            
            // Calculate column totals
            appState.matrixData.topics.forEach(topic => {
                topic.contents.forEach(content => {
                    Object.keys(totals).forEach(key => {
                        totals[key] += parseInt(content.values[key]) || 0;
                    });
                });
            });
            
            // Update footer totals
            document.getElementById('totalMC1').textContent = totals.mc1;
            document.getElementById('totalMC2').textContent = totals.mc2;
            document.getElementById('totalMC3').textContent = totals.mc3;
            document.getElementById('totalTF1').textContent = totals.tf1;
            document.getElementById('totalTF2').textContent = totals.tf2;
            document.getElementById('totalTF3').textContent = totals.tf3;
            document.getElementById('totalSA1').textContent = totals.sa1;
            document.getElementById('totalSA2').textContent = totals.sa2;
            document.getElementById('totalSA3').textContent = totals.sa3;
            document.getElementById('totalE1').textContent = totals.e1;
            document.getElementById('totalE2').textContent = totals.e2;
            document.getElementById('totalE3').textContent = totals.e3;
            
            // Calculate grand total (total questions)
            const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0);
            document.getElementById('grandTotal').textContent = grandTotal;
            
            // Calculate totals by type
            const totalMC = totals.mc1 + totals.mc2 + totals.mc3;  // Câu trắc nghiệm nhiều lựa chọn
            const totalTF = totals.tf1 + totals.tf2 + totals.tf3;  // Câu trắc nghiệm Đúng-Sai (mỗi câu = 4 ý × 0.25đ)
            const totalSA = totals.sa1 + totals.sa2 + totals.sa3;  // Câu trả lời ngắn
            const totalE = totals.e1 + totals.e2 + totals.e3;      // Câu tự luận
            
            // SCORE CALCULATION - Cấp độ tương ứng
            // MC: mỗi câu = 0.25 điểm (tổng 30%)
            // TF: mỗi câu = 0.25 điểm (nhưng gộp 4 ý thành 1 câu, tổng 20%)
            // SA: mỗi câu = 0.5 điểm (tổng 20%)
            // Essay: mỗi ý = 1 điểm (tổng 30%)
            
            const scoreMC = totalMC * 0.25;           // Nhiều lựa chọn: 0.25đ/câu
            const scoreTF = totalTF * 0.25;           // Đúng-Sai (4 ý/1 câu): 0.25đ/câu
            const scoreSA = totalSA * 0.5;            // Trả lời ngắn: 0.5đ/câu
            const scoreE = totalE * 1;                // Tự luận: 1đ/ý
            const totalScore = scoreMC + scoreTF + scoreSA + scoreE;
            
            // Calculate percentage distribution dựa vào điểm thực tế
            const percentMC = totalScore > 0 ? ((scoreMC / totalScore) * 100).toFixed(1) : 0;
            const percentTF = totalScore > 0 ? ((scoreTF / totalScore) * 100).toFixed(1) : 0;
            const percentSA = totalScore > 0 ? ((scoreSA / totalScore) * 100).toFixed(1) : 0;
            const percentE = totalScore > 0 ? ((scoreE / totalScore) * 100).toFixed(1) : 0;
            
            // Update score displays
            document.getElementById('totalScoreMC').textContent = scoreMC.toFixed(2) + ' điểm';
            document.getElementById('totalScoreTF').textContent = scoreTF.toFixed(2) + ' điểm';
            document.getElementById('totalScoreSA').textContent = scoreSA.toFixed(2) + ' điểm';
            document.getElementById('totalScoreE').textContent = scoreE.toFixed(2) + ' điểm';
            document.getElementById('grandTotalScore').textContent = totalScore.toFixed(2);
            document.getElementById('totalScoreDisplay').textContent = totalScore.toFixed(2) + ' điểm';
            
            // Update percentage displays
            document.getElementById('percentMC').textContent = percentMC + '%';
            document.getElementById('percentTF').textContent = percentTF + '%';
            document.getElementById('percentSA').textContent = percentSA + '%';
            document.getElementById('percentE').textContent = percentE + '%';
            
            // Store calculation metadata for Smart Automation
            appState.matrixData.scoreCalculation = {
                mc: { count: totalMC, pointPerQuestion: 0.25, totalScore: scoreMC },
                tf: { count: totalTF, pointPerQuestion: 0.25, totalScore: scoreTF },
                sa: { count: totalSA, pointPerQuestion: 0.5, totalScore: scoreSA },
                e: { count: totalE, pointPerQuestion: 1.5, totalScore: scoreE },
                grandTotal: totalScore
            };
            
            // Validate difficulty level balance (Biết:Hiểu:Vận dụng should be roughly 1:1:1 or 2:2:1)
            validateDifficultyBalance(totals);
            
            // Update stats
            updateStats();
            
            // Re-render to update row totals
            renderMatrix();
        }
        
        function validateDifficultyBalance(totals) {
            // Calculate difficulty level totals
            const biet = totals.mc1 + totals.tf1 + totals.sa1 + totals.e1;
            const hieu = totals.mc2 + totals.tf2 + totals.sa2 + totals.e2;
            const vandung = totals.mc3 + totals.tf3 + totals.sa3 + totals.e3;
            
            // Recommended ratio: Biết 20%, Hiểu 40%, Vận dụng 40% according to Ministry guidelines
            const total = biet + hieu + vandung;
            
            if (total > 0) {
                const bietPercent = ((biet / total) * 100).toFixed(0);
                const hieuPercent = ((hieu / total) * 100).toFixed(0);
                const vandungPercent = ((vandung / total) * 100).toFixed(0);
                
                // Store balance info for validation tooltip
                appState.matrixData.difficultyBalance = {
                    biet: { count: biet, percent: bietPercent },
                    hieu: { count: hieu, percent: hieuPercent },
                    vandung: { count: vandung, percent: vandungPercent },
                    recommendation: 'Khuyến nghị: Biết 20%, Hiểu 40%, Vận dụng 40%'
                };
                
                // Check if balance is acceptable
                const balanceOk = Math.abs(hieuPercent - 40) <= 10 && Math.abs(vandungPercent - 40) <= 10;
                if (!balanceOk && total >= 10) {
                    console.warn('⚠️ Cân bằng mức độ không phù hợp:', appState.matrixData.difficultyBalance);
                }
            }
        }
        
        // ==================== STEP 10: SMART AUTOMATION MODULE ====================
        
        function autoCalculateAll() {
            // Get all totals from matrix
            const totals = {
                mc1: 0, mc2: 0, mc3: 0,
                tf1: 0, tf2: 0, tf3: 0,
                sa1: 0, sa2: 0, sa3: 0,
                e1: 0, e2: 0, e3: 0
            };
            
            appState.matrixData.topics.forEach(topic => {
                topic.contents.forEach(content => {
                    Object.keys(totals).forEach(key => {
                        totals[key] += parseInt(content.values[key]) || 0;
                    });
                });
            });
            
            // Calculate total questions
            const totalQuestions = Object.values(totals).reduce((a, b) => a + b, 0);
            
            // Calculate by type
            const totalMC = totals.mc1 + totals.mc2 + totals.mc3;
            const totalTF = totals.tf1 + totals.tf2 + totals.tf3;
            const totalSA = totals.sa1 + totals.sa2 + totals.sa3;
            const totalE = totals.e1 + totals.e2 + totals.e3;
            
            // Calculate scores based on points per question
            // MC: 0.25đ/câu (30%)
            // TF: 0.25đ/câu (20%) - mỗi câu = 4 ý × 0.25đ
            // SA: 0.5đ/câu (20%)
            // Essay: 1đ/ý (30%)
            const scoreMC = totalMC * 0.25;
            const scoreTF = totalTF * 0.25;
            const scoreSA = totalSA * 0.5;
            const scoreE = totalE * 1;
            const totalScore = scoreMC + scoreTF + scoreSA + scoreE;
            
            // Calculate percentages
            const percentMC = totalScore > 0 ? ((scoreMC / totalScore) * 100).toFixed(1) : 0;
            const percentTF = totalScore > 0 ? ((scoreTF / totalScore) * 100).toFixed(1) : 0;
            const percentSA = totalScore > 0 ? ((scoreSA / totalScore) * 100).toFixed(1) : 0;
            const percentE = totalScore > 0 ? ((scoreE / totalScore) * 100).toFixed(1) : 0;
            
            // Update display
            document.getElementById('autoTotalQuestions').textContent = totalQuestions;
            document.getElementById('autoTotalTopics').textContent = appState.matrixData.topics.length;
            document.getElementById('autoTotalScore').textContent = totalScore.toFixed(2) + ' điểm';
            
            // Exam time from general info
            const examTime = appState.generalInfo.thoiGian || '-';
            document.getElementById('autoExamTime').textContent = examTime + ' phút';
            
            // Score displays
            document.getElementById('autoScoreMC').textContent = scoreMC.toFixed(2);
            document.getElementById('autoScoreTF').textContent = scoreTF.toFixed(2);
            document.getElementById('autoScoreSA').textContent = scoreSA.toFixed(2);
            document.getElementById('autoScoreE').textContent = scoreE.toFixed(2);
            
            // Percentage displays
            document.getElementById('autoPercentMC').textContent = percentMC + '%';
            document.getElementById('autoPercentTF').textContent = percentTF + '%';
            document.getElementById('autoPercentSA').textContent = percentSA + '%';
            document.getElementById('autoPercentE').textContent = percentE + '%';
            
            // Update difficulty balance
            updateBalanceDisplay(totals);
            
            showToast('✅ Đã cập nhật tất cả tính toán! Tổng điểm: ' + totalScore.toFixed(2) + ' điểm', 'success');
        }
        
        function updateBalanceDisplay(totals) {
            const biet = totals.mc1 + totals.tf1 + totals.sa1 + totals.e1;
            const hieu = totals.mc2 + totals.tf2 + totals.sa2 + totals.e2;
            const vandung = totals.mc3 + totals.tf3 + totals.sa3 + totals.e3;
            const total = biet + hieu + vandung;
            
            if (total > 0) {
                const bietPercent = ((biet / total) * 100).toFixed(0);
                const hieuPercent = ((hieu / total) * 100).toFixed(0);
                const vandungPercent = ((vandung / total) * 100).toFixed(0);
                
                document.getElementById('balanceBiet').style.width = bietPercent + '%';
                document.getElementById('balanceBiet').textContent = bietPercent + '%';
                
                document.getElementById('balanceHieu').style.width = hieuPercent + '%';
                document.getElementById('balanceHieu').textContent = hieuPercent + '%';
                
                document.getElementById('balanceVandung').style.width = vandungPercent + '%';
                document.getElementById('balanceVandung').textContent = vandungPercent + '%';
            }
        }
        
        function autoBalanceDifficulty() {
            if (appState.matrixData.topics.length === 0) {
                showToast('Vui lòng tạo ma trận đề trước', 'error');
                return;
            }
            
            // Get current totals
            const totals = {
                mc1: 0, mc2: 0, mc3: 0,
                tf1: 0, tf2: 0, tf3: 0,
                sa1: 0, sa2: 0, sa3: 0,
                e1: 0, e2: 0, e3: 0
            };
            
            appState.matrixData.topics.forEach(topic => {
                topic.contents.forEach(content => {
                    Object.keys(totals).forEach(key => {
                        totals[key] += parseInt(content.values[key]) || 0;
                    });
                });
            });
            
            const totalQuestions = Object.values(totals).reduce((a, b) => a + b, 0);
            
            // Target distribution: Biết 20%, Hiểu 40%, Vận dụng 40%
            const targetBiet = Math.round(totalQuestions * 0.2);
            const targetHieu = Math.round(totalQuestions * 0.4);
            const targetVandung = Math.round(totalQuestions * 0.4);
            
            const currentBiet = totals.mc1 + totals.tf1 + totals.sa1 + totals.e1;
            const currentHieu = totals.mc2 + totals.tf2 + totals.sa2 + totals.e2;
            const currentVandung = totals.mc3 + totals.tf3 + totals.sa3 + totals.e3;
            
            // Proportionally adjust each difficulty level
            if (currentBiet > 0) {
                const ratio = targetBiet / currentBiet;
                Object.keys(totals).forEach(key => {
                    if (key.includes('1')) {
                        const newVal = Math.round(totals[key] * ratio);
                        totals[key] = newVal;
                    }
                });
            }
            
            if (currentHieu > 0) {
                const ratio = targetHieu / currentHieu;
                Object.keys(totals).forEach(key => {
                    if (key.includes('2')) {
                        const newVal = Math.round(totals[key] * ratio);
                        totals[key] = newVal;
                    }
                });
            }
            
            if (currentVandung > 0) {
                const ratio = targetVandung / currentVandung;
                Object.keys(totals).forEach(key => {
                    if (key.includes('3')) {
                        const newVal = Math.round(totals[key] * ratio);
                        totals[key] = newVal;
                    }
                });
            }
            
            // Apply changes to first topic's first content as example
            if (appState.matrixData.topics.length > 0 && appState.matrixData.topics[0].contents.length > 0) {
                const content = appState.matrixData.topics[0].contents[0];
                content.values = totals;
                renderMatrix();
                calculateMatrix();
                saveState();
                showToast('✅ Đã cân bằng mức độ câu hỏi theo khuyến nghị!', 'success');
            }
        }
        
        function updateStats() {
            let totalQuestions = 0;
            let totalContents = 0;
            
            appState.matrixData.topics.forEach(topic => {
                totalContents += topic.contents.length;
                topic.contents.forEach(content => {
                    totalQuestions += Object.values(content.values).reduce((a, b) => a + (parseInt(b) || 0), 0);
                });
            });
            
            document.getElementById('statsTotalQuestions').textContent = totalQuestions;
            document.getElementById('statsTotalTopics').textContent = appState.matrixData.topics.length;
            document.getElementById('statsTotalKnowledge').textContent = totalContents;
        }
        
        function saveMatrix() {
            try {
                const matrixSnapshot = JSON.parse(JSON.stringify(appState.matrixData));
                localStorage.setItem('cv7991SavedMatrix', JSON.stringify(matrixSnapshot));
                saveState();
                showToast('Đã lưu ma trận đề. Lần sau mở ứng dụng sẽ tự khôi phục.', 'success');
            } catch (error) {
                showToast('Không thể lưu ma trận. Bộ nhớ trình duyệt có thể đã đầy.', 'error');
            }
        }
        
        function resetMatrix() {
            appState.matrixData.topics = [];
            topicCounter = 0;
            renderMatrix();
            calculateMatrix();
            saveState();
            showToast('Đã đặt lại ma trận đề', 'info');
        }
        
        // ==================== SPECIFICATION BUILDER MODULE ====================
        
        function syncFromMatrix() {
            appState.specificationData.rows = [];
            
            appState.matrixData.topics.forEach((topic, topicIndex) => {
                topic.contents.forEach((content, contentIndex) => {
                    appState.specificationData.rows.push({
                        id: `spec_${Date.now()}_${topicIndex}_${contentIndex}`,
                        topicName: topic.name,
                        contentName: content.name,
                        requirements: {
                            biet: '',
                            hieu: '',
                            vandung: ''
                        },
                        generatedFromMaterials: false,
                        values: { ...content.values }
                    });
                });
            });
            
            renderSpecification();
            saveState();
            showToast('Đã đồng bộ dữ liệu từ ma trận', 'success');
        }
        
        function addSpecRow() {
            appState.specificationData.rows.push({
                id: `spec_${Date.now()}`,
                topicName: 'Chủ đề mới',
                contentName: 'Nội dung mới',
                requirements: {
                    biet: '',
                    hieu: '',
                    vandung: ''
                },
                generatedFromMaterials: false,
                values: {
                    mc1: 0, mc2: 0, mc3: 0,
                    tf1: 0, tf2: 0, tf3: 0,
                    sa1: 0, sa2: 0, sa3: 0,
                    e1: 0, e2: 0, e3: 0
                }
            });
            
            renderSpecification();
            showToast('Đã thêm hàng mới', 'success');
        }
        
        function renderSpecification() {
            const tbody = document.getElementById('specBody');
            tbody.innerHTML = '';
            
            appState.specificationData.rows.forEach((row, index) => {
                const tr = document.createElement('tr');
                
                // Build requirements text with AI generation info
                let requirementsDisplay = row.requirements.biet || '';
                let aiLabel = '';
                if (row.generatedFromMaterials) {
                    aiLabel = '<i class="bi bi-lightning-fill text-warning me-1" title="AI tạo từ tài liệu"></i>';
                }
                
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>
                        <input type="text" value="${row.topicName}" 
                               onchange="updateSpecField('${row.id}', 'topicName', this.value)">
                    </td>
                    <td>
                        <input type="text" value="${row.contentName}" 
                               onchange="updateSpecField('${row.id}', 'contentName', this.value)">
                    </td>
                    <td class="requirement-cell">
                        <div style="position: relative;">
                            ${aiLabel}
                            <textarea placeholder="- Biết:&#10;- Hiểu:&#10;- Vận dụng:" 
                                      onchange="updateSpecRequirement('${row.id}', this.value)">${requirementsDisplay}</textarea>
                            <button class="btn btn-sm btn-outline-info mt-1" onclick="generateRequirementsFromMaterials('${row.id}')" title="AI sinh từ tài liệu">
                                <i class="bi bi-lightning-fill"></i> AI
                            </button>
                        </div>
                    </td>
                    <td><input type="number" min="0" value="${row.values.mc1}" onchange="updateSpecValue('${row.id}', 'mc1', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.mc2}" onchange="updateSpecValue('${row.id}', 'mc2', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.mc3}" onchange="updateSpecValue('${row.id}', 'mc3', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.tf1}" onchange="updateSpecValue('${row.id}', 'tf1', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.tf2}" onchange="updateSpecValue('${row.id}', 'tf2', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.tf3}" onchange="updateSpecValue('${row.id}', 'tf3', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.sa1}" onchange="updateSpecValue('${row.id}', 'sa1', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.sa2}" onchange="updateSpecValue('${row.id}', 'sa2', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.sa3}" onchange="updateSpecValue('${row.id}', 'sa3', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.e1}" onchange="updateSpecValue('${row.id}', 'e1', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.e2}" onchange="updateSpecValue('${row.id}', 'e2', this.value)"></td>
                    <td><input type="number" min="0" value="${row.values.e3}" onchange="updateSpecValue('${row.id}', 'e3', this.value)"></td>
                `;
                tbody.appendChild(tr);
            });
        }
        
        function updateSpecField(rowId, field, value) {
            const row = appState.specificationData.rows.find(r => r.id === rowId);
            if (row) {
                row[field] = value;
                saveState();
            }
        }
        
        function updateSpecRequirement(rowId, value) {
            const row = appState.specificationData.rows.find(r => r.id === rowId);
            if (row) {
                row.requirements.biet = value;
                row.generatedFromMaterials = false;  // Mark as manually edited
                saveState();
            }
        }
        
        function generateRequirementsFromMaterials(rowId) {
            const row = appState.specificationData.rows.find(r => r.id === rowId);
            if (!row) return;
            if (row.isGenerating) { showToast('Đang tạo yêu cầu, vui lòng đợi', 'info'); return; }
            const sourceText = (appState.generalMaterials || []).map(file => `${file.name}\n${file.extractedText || ''}`).join('\n').trim();
            if (!sourceText) { showToast('Vui lòng tải lên PDF, TXT, CSV, JSON hoặc XLSX có nội dung văn bản trước', 'error'); return; }
            row.isGenerating = true;
            showLoading(true);
            setTimeout(() => {
                const topicText = `${row.topicName} ${row.contentName}`.toLowerCase();
                const sentences = sourceText.replace(/\s+/g, ' ').split(/[.!?;]+/).map(s => s.trim()).filter(s => s.length > 20);
                const relevant = sentences.filter(s => topicText.split(/\s+/).some(word => word.length > 3 && s.toLowerCase().includes(word))).slice(0, 9);
                const selected = (relevant.length ? relevant : sentences).slice(0, 9);
                const pick = (start, fallback) => selected.slice(start, start + 3).map(s => `  • ${s}`).join('\n') || `  • ${fallback}`;
                row.requirements.biet = `BIẾT:\n${pick(0, `Nêu được khái niệm và thuật ngữ cốt lõi về ${row.contentName}.`)}\n\nHIỂU:\n${pick(3, `Giải thích được đặc điểm, mối liên hệ của ${row.contentName}.`)}\n\nVẬN DỤNG:\n${pick(6, `Vận dụng kiến thức về ${row.contentName} để giải quyết tình huống phù hợp.`)}`;
                row.generatedFromMaterials = true;
                row.isGenerating = false; showLoading(false); renderSpecification(); saveState();
                showToast('Đã sinh yêu cầu cần đạt theo dữ liệu tài liệu học tập', 'success');
            }, 150);
        }
        
        // Luồng sinh yêu cầu hiện dùng kho tài liệu chung.
        // Phần xử lý cũ theo từng bài đã được loại bỏ để không làm gián đoạn khởi tạo trang.
        // Mẫu dự phòng cũ được giữ lại để tương thích dữ liệu.
        // NEW: Fast template-based requirement generation (no file processing needed)
        function generateRequirementsFromTemplate(contentName, fileCount) {
            const templates = [
                {
                    level: 'Biết',
                    items: [
                        `Định nghĩa và khái niệm cơ bản về ${contentName}`,
                        `Liệt kê các đặc điểm chính của ${contentName}`,
                        `Nhắc lại những yếu tố cấu thành ${contentName}`,
                        `Kể tên các loại/phân loại của ${contentName}`
                    ]
                },
                {
                    level: 'Hiểu',
                    items: [
                        `Giải thích nguyên lý hoạt động của ${contentName}`,
                        `Phân biệt các trường hợp/dạng khác nhau của ${contentName}`,
                        `Mô tả quy trình/chu trình liên quan đến ${contentName}`,
                        `Trình bày mối liên hệ giữa các yếu tố trong ${contentName}`
                    ]
                },
                {
                    level: 'Vận dụng',
                    items: [
                        `Áp dụng kiến thức về ${contentName} để giải quyết bài tập thực tế`,
                        `Phân tích tình huống liên quan ${contentName} và đưa ra kết luận`,
                        `Tổng hợp kiến thức từ nhiều khía cạnh của ${contentName}`,
                        `Dự đoán kết quả/hệ quả khi thay đổi yếu tố trong ${contentName}`
                    ]
                }
            ];
            
            let requirements = '';
            templates.forEach(template => {
                const randomItem = template.items[Math.floor(Math.random() * template.items.length)];
                requirements += `- ${template.level}:\n  • ${randomItem}\n`;
            });
            
            return requirements;
        }
        
        function updateSpecValue(rowId, field, value) {
            const row = appState.specificationData.rows.find(r => r.id === rowId);
            if (row) {
                row.values[field] = parseInt(value) || 0;
                saveState();
            }
        }
        
        function saveSpecification() {
            saveState();
            showToast('Đã lưu bản đặc tả thành công!', 'success');
        }
        
        // ==================== MATERIALS MANAGEMENT MODULE ====================
        
        function syncMaterialsFromMatrix() {
            if (appState.matrixData.topics.length === 0) {
                showToast('Vui lòng tạo ma trận đề trước', 'error');
                return;
            }
            
            // Initialize materials data structure from matrix
            appState.materialsData = {};
            appState.materialIndex = {};  // NEW: Create fast lookup index
            
            appState.matrixData.topics.forEach((topic, topicIdx) => {
                const topicId = topic.id;
                appState.materialsData[topicId] = {
                    topicName: topic.name,
                    contents: {}
                };
                
                topic.contents.forEach(content => {
                    const contentId = content.id;
                    appState.materialsData[topicId].contents[contentId] = {
                        contentName: content.name,
                        files: []
                    };
                    
                    // NEW: Build fast lookup index
                    const indexKey = `${topic.name}||${content.name}`;
                    appState.materialIndex[indexKey] = {
                        topicId: topicId,
                        contentId: contentId
                    };
                });
            });
            
            renderMaterialsStructure();
            saveState();
            showToast('✅ Đã đồng bộ cấu trúc từ ma trận đề. Bây giờ bạn có thể tải lên tài liệu cho từng nội dung kiến thức', 'success');
        }
        
        function renderMaterialsStructure() {
            const container = document.getElementById('materialsContainer');
            
            if (Object.keys(appState.materialsData).length === 0) {
                container.innerHTML = `
                    <div class="alert alert-info">
                        <i class="bi bi-info-circle me-2"></i>
                        <strong>Chưa có dữ liệu ma trận đề!</strong><br>
                        Vui lòng đồng bộ từ ma trận đề để bắt đầu quản lý tài liệu học tập theo chủ đề/nội dung kiến thức.
                    </div>
                `;
                return;
            }
            
            container.innerHTML = '';
            
            appState.matrixData.topics.forEach((topic, topicIdx) => {
                const topicId = topic.id;
                const topicMaterials = appState.materialsData[topicId];
                
                const topicCard = document.createElement('div');
                topicCard.className = 'topic-material-card';
                
                const header = document.createElement('div');
                header.className = 'topic-material-header';
                header.innerHTML = `
                    <h5>
                        <i class="bi bi-book"></i>
                        <span>Chủ đề ${topicIdx + 1}: ${topic.name}</span>
                    </h5>
                    <div>
                        <span class="badge bg-primary me-2" id="materialCount_${topicId}">0 tài liệu</span>
                        <i class="bi bi-chevron-down collapse-icon"></i>
                    </div>
                `;
                
                header.addEventListener('click', () => {
                    contentDiv.style.display = contentDiv.style.display === 'none' ? 'block' : 'none';
                    header.classList.toggle('collapsed');
                });
                
                const contentDiv = document.createElement('div');
                contentDiv.className = 'topic-material-content';
                contentDiv.style.display = 'none';
                
                // Add content material groups
                topic.contents.forEach((content, contentIdx) => {
                    const contentId = content.id;
                    const contentMaterials = topicMaterials.contents[contentId];
                    
                    const contentGroup = document.createElement('div');
                    contentGroup.className = 'content-material-group';
                    contentGroup.id = `materialGroup_${contentId}`;
                    
                    contentGroup.innerHTML = `
                        <div class="content-material-title">
                            <i class="bi bi-file-earmark-text"></i>
                            ${content.name}
                        </div>
                        <div class="upload-dropzone" onclick="document.getElementById('fileInput_${contentId}').click()">
                            <i class="bi bi-cloud-arrow-up-fill"></i>
                            <div class="upload-dropzone-text">
                                Kéo thả file hoặc click để chọn<br>
                                <small>PDF, JPG, PNG (Tối đa 50MB)</small>
                            </div>
                        </div>
                        <input type="file" id="fileInput_${contentId}" multiple accept=".pdf,.jpg,.jpeg,.png" 
                               style="display: none;" 
                               onchange="handleMaterialFileUpload(event, '${topicId}', '${contentId}')">
                        <ul class="material-files-list" id="filesList_${contentId}">
                            <!-- Files will be listed here -->
                        </ul>
                    `;
                    
                    // Add drag-drop support
                    const dropzone = contentGroup.querySelector('.upload-dropzone');
                    dropzone.addEventListener('dragover', (e) => {
                        e.preventDefault();
                        dropzone.classList.add('dragover');
                    });
                    
                    dropzone.addEventListener('dragleave', () => {
                        dropzone.classList.remove('dragover');
                    });
                    
                    dropzone.addEventListener('drop', (e) => {
                        e.preventDefault();
                        dropzone.classList.remove('dragover');
                        handleMaterialFilesDropped(e.dataTransfer.files, topicId, contentId);
                    });
                    
                    contentDiv.appendChild(contentGroup);
                });
                
                topicCard.appendChild(header);
                topicCard.appendChild(contentDiv);
                container.appendChild(topicCard);
            });
            
            // Render all files
            renderAllMaterialFiles();
        }
        
        function handleMaterialFileUpload(event, topicId, contentId) {
            handleMaterialFilesDropped(event.target.files, topicId, contentId);
        }
        
        function handleMaterialFilesDropped(files, topicId, contentId) {
            const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
            
            Array.from(files).forEach(file => {
                if (!allowedTypes.includes(file.type)) {
                    showToast(`File "${file.name}" không được hỗ trợ`, 'error');
                    return;
                }
                
                if (file.size > 50 * 1024 * 1024) {
                    showToast(`File "${file.name}" vượt quá 50MB`, 'error');
                    return;
                }
                
                const reader = new FileReader();
                reader.onload = (e) => {
                    const fileData = {
                        id: `file_${Date.now()}_${Math.random()}`,
                        name: file.name,
                        type: file.type,
                        size: file.size,
                        data: e.target.result,
                        uploadedAt: new Date().toISOString()
                    };
                    
                    if (!appState.materialsData[topicId]) {
                        appState.materialsData[topicId] = { contents: {} };
                    }
                    if (!appState.materialsData[topicId].contents[contentId]) {
                        appState.materialsData[topicId].contents[contentId] = { files: [] };
                    }
                    
                    appState.materialsData[topicId].contents[contentId].files.push(fileData);
                    
                    renderAllMaterialFiles();
                    updateMaterialCounts();
                    saveState();
                    showToast(`✅ Đã tải lên "${file.name}"`, 'success');
                };
                
                reader.readAsDataURL(file);
            });
        }
        
        function renderAllMaterialFiles() {
            Object.keys(appState.materialsData).forEach(topicId => {
                const topicMaterials = appState.materialsData[topicId];
                Object.keys(topicMaterials.contents).forEach(contentId => {
                    const filesList = document.getElementById(`filesList_${contentId}`);
                    if (!filesList) return;
                    
                    const files = topicMaterials.contents[contentId].files || [];
                    filesList.innerHTML = '';
                    
                    files.forEach(file => {
                        const li = document.createElement('li');
                        li.className = 'material-file-item';
                        
                        const icon = file.type === 'application/pdf' ? 'bi-file-earmark-pdf' : 'bi-file-earmark-image';
                        const size = formatFileSize(file.size);
                        
                        li.innerHTML = `
                            <div class="material-file-icon">
                                <i class="bi ${icon}"></i>
                            </div>
                            <div class="material-file-info">
                                <div class="material-file-name" title="${file.name}">${file.name}</div>
                                <div class="material-file-size">${size}</div>
                            </div>
                            <div class="material-file-actions">
                                <button class="btn btn-sm btn-outline-primary" onclick="previewMaterialFile('${topicId}', '${contentId}', '${file.id}')" title="Xem trước">
                                    <i class="bi bi-eye"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-danger" onclick="deleteMaterialFile('${topicId}', '${contentId}', '${file.id}')" title="Xóa">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        `;
                        
                        filesList.appendChild(li);
                    });
                });
            });
        }
        
        function updateMaterialCounts() {
            appState.matrixData.topics.forEach(topic => {
                const topicId = topic.id;
                const topicMaterials = appState.materialsData[topicId];
                
                let totalFiles = 0;
                Object.keys(topicMaterials.contents || {}).forEach(contentId => {
                    totalFiles += (topicMaterials.contents[contentId].files || []).length;
                });
                
                const badge = document.getElementById(`materialCount_${topicId}`);
                if (badge) {
                    badge.textContent = `${totalFiles} tài liệu`;
                }
            });
        }
        
        function previewMaterialFile(topicId, contentId, fileId) {
            const file = appState.materialsData[topicId].contents[contentId].files.find(f => f.id === fileId);
            if (!file) return;
            
            // Create modal for preview
            const modal = document.createElement('div');
            modal.className = 'modal d-block';
            modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
            
            if (file.type === 'application/pdf') {
                modal.innerHTML = `
                    <div class="modal-dialog modal-lg" style="margin-top: 20px; max-height: 90vh;">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">${file.name}</h5>
                                <button type="button" class="btn-close" onclick="this.closest('.modal').remove()"></button>
                            </div>
                            <div class="modal-body" style="max-height: 70vh; overflow-y: auto;">
                                <div id="pdfPreview"></div>
                            </div>
                        </div>
                    </div>
                `;
            } else {
                modal.innerHTML = `
                    <div class="modal-dialog modal-lg" style="margin-top: 20px;">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title">${file.name}</h5>
                                <button type="button" class="btn-close" onclick="this.closest('.modal').remove()"></button>
                            </div>
                            <div class="modal-body text-center">
                                <img src="${file.data}" style="max-width: 100%; border-radius: 8px;">
                            </div>
                        </div>
                    </div>
                `;
            }
            
            document.body.appendChild(modal);
            
            if (file.type === 'application/pdf') {
                renderPDF(file.data, document.getElementById('pdfPreview'));
            }
        }
        
        function deleteMaterialFile(topicId, contentId, fileId) {
            appState.materialsData[topicId].contents[contentId].files = 
                appState.materialsData[topicId].contents[contentId].files.filter(f => f.id !== fileId);
            
            renderAllMaterialFiles();
            updateMaterialCounts();
            saveState();
            showToast('Đã xóa tài liệu', 'info');
        }
        
        function toggleAllMaterials() {
            const headers = document.querySelectorAll('.topic-material-header');
            const allOpen = Array.from(headers).every(h => !h.classList.contains('collapsed'));
            
            headers.forEach(header => {
                const content = header.nextElementSibling;
                if (allOpen) {
                    content.style.display = 'none';
                    header.classList.add('collapsed');
                } else {
                    content.style.display = 'block';
                    header.classList.remove('collapsed');
                }
            });
        }
        
        // ==================== FILE UPLOAD MODULE ====================
        
        const uploadArea = null;  // Legacy element - no longer used
        
        // Upload handlers removed - now using materials management system
        
        function renderGeneralMaterials() {
            const list = document.getElementById('generalMaterialsList');
            const status = document.getElementById('generalMaterialsStatus');
            if (!list || !status) return;
            const files = appState.generalMaterials || [];
            status.textContent = files.length ? `Đã tải ${files.length} file nguồn. Hệ thống sẽ căn cứ vào nội dung đã đọc để sinh yêu cầu cần đạt.` : 'Chưa có tài liệu. Hãy tải lên file nguồn để sinh yêu cầu cần đạt.';
            list.innerHTML = files.map(file => `<div class="file-item"><div class="file-icon"><i class="bi ${file.type === 'application/pdf' ? 'bi-file-earmark-pdf' : 'bi-file-earmark-text'}"></i></div><div class="file-info"><div class="file-name">${file.name}</div><div class="file-size">${formatFileSize(file.size)} · ${file.extractedText ? 'Đã đọc nội dung' : 'File hình ảnh hoặc chưa trích xuất được văn bản'}</div></div><button class="btn btn-sm btn-outline-danger" onclick="removeGeneralMaterial('${file.id}')" aria-label="Xóa ${file.name}"><i class="bi bi-trash"></i></button></div>`).join('');
        }

        async function extractMaterialText(file) {
            if (file.type === 'text/plain' || file.name.match(/\\.(txt|csv|json)$/i)) return await file.text();
            if (file.type === 'application/pdf' || file.name.match(/\\.pdf$/i)) {
                const pdf = await pdfjsLib.getDocument(await file.arrayBuffer()).promise;
                let text = '';
                for (let pageNo = 1; pageNo <= Math.min(pdf.numPages, 30); pageNo++) {
                    const page = await pdf.getPage(pageNo);
                    const content = await page.getTextContent();
                    text += content.items.map(item => item.str).join(' ') + '\\n';
                }
                return text;
            }
            if (typeof XLSX !== 'undefined' && file.name.match(/\\.(xlsx|xls)$/i)) {
                const workbook = XLSX.read(await file.arrayBuffer(), {type: 'array'});
                return workbook.SheetNames.map(name => XLSX.utils.sheet_to_csv(workbook.Sheets[name])).join('\\n');
            }
            return '';
        }

        async function handleGeneralMaterials(files) {
            if (!appState.generalMaterials) appState.generalMaterials = [];
            for (const file of Array.from(files)) {
                try {
                    const extractedText = (await extractMaterialText(file)).trim().substring(0, 120000);
                    appState.generalMaterials.push({id: `general_${Date.now()}_${Math.random()}`, name: file.name, type: file.type, size: file.size, extractedText, uploadedAt: new Date().toISOString()});
                } catch (error) { showToast(`Không đọc được file "${file.name}"`, 'error'); }
            }
            saveState(); renderGeneralMaterials(); showToast('Đã cập nhật kho tài liệu nguồn', 'success');
        }
        function removeGeneralMaterial(id) { appState.generalMaterials = (appState.generalMaterials || []).filter(file => file.id !== id); saveState(); renderGeneralMaterials(); }

        function formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        }
        
        async function renderPDF(dataUrl, container) {
            try {
                const loadingTask = pdfjsLib.getDocument(dataUrl);
                const pdf = await loadingTask.promise;
                
                container.innerHTML = '';
                
                for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
                    const page = await pdf.getPage(i);
                    const scale = 1.5;
                    const viewport = page.getViewport({ scale });
                    
                    const pageDiv = document.createElement('div');
                    pageDiv.className = 'pdf-page';
                    
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;
                    
                    pageDiv.appendChild(canvas);
                    container.appendChild(pageDiv);
                    
                    await page.render({
                        canvasContext: context,
                        viewport: viewport
                    }).promise;
                }
                
                if (pdf.numPages > 10) {
                    container.innerHTML += `<p class="text-muted text-center mt-3">Hiển thị 10/${pdf.numPages} trang</p>`;
                }
            } catch (error) {
                container.innerHTML = `<div class="alert alert-danger">Không thể hiển thị PDF: ${error.message}</div>`;
            }
        }
        
        // ==================== EXPORT MODULE ====================
        
        function updateExportPreview() {
            const info = appState.generalInfo;
            
            document.getElementById('exportSo').textContent = info.soDucdao || 'Sở GD&ĐT ...';
            document.getElementById('exportTruong').textContent = info.truong || 'Trường THPT ...';
            document.getElementById('exportTitle').textContent = info.kyKiemTra || 'MA TRẬN ĐỀ KIỂM TRA GIỮA KỲ I';
            document.getElementById('exportSubtitle').innerHTML = `MÔN: ${(info.monHoc || 'TIN HỌC').toUpperCase()} - LỚP ${info.khoiLop || '10'}<br>Năm học: ${info.namHoc || '2026 - 2027'}<br>Thời gian làm bài: ${info.thoiGian || '45'} phút`;
            document.getElementById('exportTeacher').textContent = info.tenGiaoVien || '...';
            const exportSignature = document.getElementById('exportSignature');
            if (info.signatureData) {
                exportSignature.src = info.signatureData;
                exportSignature.style.display = 'block';
            } else {
                exportSignature.removeAttribute('src');
                exportSignature.style.display = 'none';
            }
            
            const today = new Date();
            document.getElementById('exportDate').textContent = `Ngày ${today.getDate()} tháng ${today.getMonth() + 1} năm ${today.getFullYear()}`;
        }
        
        async function exportToPDF(type) {
            if (appState.matrixData.topics.length === 0 && type === 'matrix') {
                showToast('❌ Vui lòng tạo ma trận đề trước', 'error');
                return;
            }
            if (appState.specificationData.rows.length === 0 && type === 'specification') {
                showToast('❌ Vui lòng tạo bản đặc tả trước', 'error');
                return;
            }
            
            showLoading(true);
            
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF('l', 'mm', 'a4');
                
                const info = appState.generalInfo;
                
                // Add header
                doc.setFontSize(12);
                doc.text(info.soDucdao || 'Sở GD&ĐT', 20, 15);
                doc.text(info.truong || 'Trường THPT', 20, 22);
                
                doc.setFontSize(16);
                doc.setFont(undefined, 'bold');
                
                if (type === 'matrix' || type === 'all') {
                    doc.text('MA TRẬN ĐỀ KIỂM TRA ĐỊNH KỲ', 148, 35, { align: 'center' });
                    doc.setFontSize(11);
                    doc.setFont(undefined, 'normal');
                    doc.text(`Môn: ${info.monHoc || ''} - Lớp ${info.khoiLop || ''} - ${info.kyKiemTra || ''}`, 148, 42, { align: 'center' });
                    doc.text(`Năm học: ${info.namHoc || ''} - Thời gian: ${info.thoiGian || ''} phút`, 148, 48, { align: 'center' });
                    if (info.signatureData) {
                        try { doc.addImage(info.signatureData, 'PNG', 222, 158, 35, 16); } catch (signatureError) { /* bỏ qua nếu ảnh không tương thích */ }
                    }
                    
                    try {
                        const matrixTable = document.getElementById('matrixTable').cloneNode(true);
                        const canvas = await html2canvas(matrixTable, { scale: 2, logging: false, allowTaint: true, useCORS: true });
                        const imgData = canvas.toDataURL('image/png');
                        
                        const imgWidth = 257;
                        const imgHeight = (canvas.height * imgWidth) / canvas.width;
                        
                        let remainingHeight = imgHeight;
                        let sourceY = 0;
                        const pageHeight = 135;
                        while (remainingHeight > 0) {
                            const sliceHeight = Math.min(pageHeight, remainingHeight);
                            if (sourceY > 0) doc.addPage();
                            const sliceCanvas = document.createElement('canvas');
                            sliceCanvas.width = canvas.width;
                            sliceCanvas.height = Math.round(canvas.height * sliceHeight / imgHeight);
                            const sliceContext = sliceCanvas.getContext('2d');
                            sliceContext.drawImage(canvas, 0, Math.round(canvas.height * sourceY / imgHeight), canvas.width, sliceCanvas.height, 0, 0, sliceCanvas.width, sliceCanvas.height);
                            doc.addImage(sliceCanvas.toDataURL('image/png'), 'PNG', 20, 55, imgWidth, sliceHeight);
                            sourceY += sliceHeight;
                            remainingHeight -= sliceHeight;
                        }
                    } catch (tableError) {
                        console.error('Table render error:', tableError);
                        doc.text('Lỗi khi xuất bảng. Vui lòng thử lại.', 20, 60);
                    }
                }
                
                if (type === 'specification' || type === 'all') {
                    if (type === 'all') doc.addPage();
                    
                    doc.setFontSize(16);
                    doc.setFont(undefined, 'bold');
                    doc.text('BẢN ĐẶC TẢ ĐỀ KIỂM TRA ĐỊNH KỲ', 148, 35, { align: 'center' });
                    doc.setFontSize(11);
                    doc.setFont(undefined, 'normal');
                    doc.text(`Môn: ${info.monHoc || ''} - Lớp ${info.khoiLop || ''} - ${info.kyKiemTra || ''}`, 148, 42, { align: 'center' });
                    doc.text(`Năm học: ${info.namHoc || ''} - Thời gian: ${info.thoiGian || ''} phút`, 148, 48, { align: 'center' });
                    if (info.signatureData) {
                        try { doc.addImage(info.signatureData, 'PNG', 222, 158, 35, 16); } catch (signatureError) { /* bỏ qua nếu ảnh không tương thích */ }
                    }
                    
                    try {
                        const specTable = document.getElementById('specTable').cloneNode(true);
                        const canvas2 = await html2canvas(specTable, { scale: 2, logging: false, allowTaint: true, useCORS: true });
                        const imgData2 = canvas2.toDataURL('image/png');
                        
                        const imgWidth2 = 257;
                        const imgHeight2 = (canvas2.height * imgWidth2) / canvas2.width;
                        
                        let remainingHeight2 = imgHeight2;
                        let sourceY2 = 0;
                        const pageHeight2 = 135;
                        while (remainingHeight2 > 0) {
                            const sliceHeight2 = Math.min(pageHeight2, remainingHeight2);
                            if (sourceY2 > 0) doc.addPage();
                            const sliceCanvas2 = document.createElement('canvas');
                            sliceCanvas2.width = canvas2.width;
                            sliceCanvas2.height = Math.round(canvas2.height * sliceHeight2 / imgHeight2);
                            const sliceContext2 = sliceCanvas2.getContext('2d');
                            sliceContext2.drawImage(canvas2, 0, Math.round(canvas2.height * sourceY2 / imgHeight2), canvas2.width, sliceCanvas2.height, 0, 0, sliceCanvas2.width, sliceCanvas2.height);
                            doc.addImage(sliceCanvas2.toDataURL('image/png'), 'PNG', 20, 55, imgWidth2, sliceHeight2);
                            sourceY2 += sliceHeight2;
                            remainingHeight2 -= sliceHeight2;
                        }
                    } catch (tableError) {
                        console.error('Table render error:', tableError);
                        doc.text('Lỗi khi xuất bảng. Vui lòng thử lại.', 20, 60);
                    }
                }
                
                // Add footer
                const pageCount = doc.internal.getNumberOfPages();
                for (let i = 1; i <= pageCount; i++) {
                    doc.setPage(i);
                    doc.setFontSize(10);
                    doc.setTextColor(100);
                    doc.text(`Giáo viên ra đề: ${info.tenGiaoVien || ''}`, 250, 193, { align: 'right' });
                    const today = new Date();
                    doc.text(`Ngày ${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`, 20, 193);
                }
                
                const filename = `CV7991_${type}_${info.monHoc || 'export'}_${Date.now()}.pdf`;
                doc.save(filename);
                
                // Log activity
                await logActivity('export', 'pdf', { type, filename });
                
                showToast('✅ Đã xuất PDF thành công! File: ' + filename, 'success');
            } catch (error) {
                console.error('PDF Export Error:', error);
                showToast('❌ Lỗi khi xuất PDF: ' + error.message, 'error');
            } finally {
                showLoading(false);
            }
        }
        
        function exportToExcel(type) {
            if (appState.matrixData.topics.length === 0 && type === 'matrix') {
                showToast('❌ Vui lòng tạo ma trận đề trước', 'error');
                return;
            }
            if (appState.specificationData.rows.length === 0 && type === 'specification') {
                showToast('❌ Vui lòng tạo bản đặc tả trước', 'error');
                return;
            }
            
            showLoading(true);
            
            try {
                const info = appState.generalInfo;
                const wb = XLSX.utils.book_new();
                
                if (type === 'matrix' || type === 'all') {
                    const matrixData = [];
                    
                    matrixData.push(['MA TRẬN ĐỀ KIỂM TRA ĐỊNH KỲ']);
                    matrixData.push(['Sở GD&ĐT: ' + (info.soDucdao || '')]);
                    matrixData.push(['Trường: ' + (info.truong || '')]);
                    matrixData.push([`Môn: ${info.monHoc || ''} - Lớp ${info.khoiLop || ''} - ${info.kyKiemTra || ''} - Năm học: ${info.namHoc || ''}`]);
                    matrixData.push([`Thời gian: ${info.thoiGian || ''} phút`]);
                    matrixData.push([]);
                    
                    matrixData.push(['TT', 'Chủ đề/Chương', 'Nội dung/đơn vị kiến thức', 
                        'MC-Biết', 'MC-Hiểu', 'MC-VD', 
                        'TF-Biết', 'TF-Hiểu', 'TF-VD',
                        'SA-Biết', 'SA-Hiểu', 'SA-VD',
                        'E-Biết', 'E-Hiểu', 'E-VD',
                        'Tổng số câu', 'Điểm', 'Tỉ lệ %']);
                    
                    let rowNum = 0;
                    appState.matrixData.topics.forEach((topic, topicIndex) => {
                        topic.contents.forEach((content, contentIndex) => {
                            rowNum++;
                            const v = content.values;
                            const total = Object.values(v).reduce((a, b) => a + (parseInt(b) || 0), 0);
                            const score = total * 0.25;
                            const percent = score > 0 ? (score * 100 / 10).toFixed(1) : 0;
                            
                            matrixData.push([
                                contentIndex === 0 ? topicIndex + 1 : '',
                                contentIndex === 0 ? topic.name : '',
                                content.name,
                                v.mc1, v.mc2, v.mc3,
                                v.tf1, v.tf2, v.tf3,
                                v.sa1, v.sa2, v.sa3,
                                v.e1, v.e2, v.e3,
                                total, score.toFixed(2), percent + '%'
                            ]);
                        });
                    });
                    
                    const matrixWs = XLSX.utils.aoa_to_sheet(matrixData);
                    XLSX.utils.book_append_sheet(wb, matrixWs, 'Ma trận đề');
                }
                
                if (type === 'specification' || type === 'all') {
                    const specData = [];
                    
                    specData.push(['BẢN ĐẶC TẢ ĐỀ KIỂM TRA ĐỊNH KỲ']);
                    specData.push(['Sở GD&ĐT: ' + (info.soDucdao || '')]);
                    specData.push(['Trường: ' + (info.truong || '')]);
                    specData.push([`Môn: ${info.monHoc || ''} - Lớp ${info.khoiLop || ''} - ${info.kyKiemTra || ''} - Năm học: ${info.namHoc || ''}`]);
                    specData.push([]);
                    
                    specData.push(['TT', 'Chủ đề/Chương', 'Nội dung/đơn vị kiến thức', 'Yêu cầu cần đạt',
                        'MC-Biết', 'MC-Hiểu', 'MC-VD',
                        'TF-Biết', 'TF-Hiểu', 'TF-VD',
                        'SA-Biết', 'SA-Hiểu', 'SA-VD',
                        'E-Biết', 'E-Hiểu', 'E-VD']);
                    
                    appState.specificationData.rows.forEach((row, index) => {
                        const v = row.values;
                        specData.push([
                            index + 1,
                            row.topicName,
                            row.contentName,
                            row.requirements.biet || '',
                            v.mc1, v.mc2, v.mc3,
                            v.tf1, v.tf2, v.tf3,
                            v.sa1, v.sa2, v.sa3,
                            v.e1, v.e2, v.e3
                        ]);
                    });
                    
                    const specWs = XLSX.utils.aoa_to_sheet(specData);
                    XLSX.utils.book_append_sheet(wb, specWs, 'Bản đặc tả');
                }
                
                const filename = `CV7991_${type}_${info.monHoc || 'export'}_${Date.now()}.xlsx`;
                XLSX.writeFile(wb, filename);
                
                // Log activity
                logActivity('export', 'excel', { type, filename });
                
                showToast('✅ Đã xuất Excel thành công! File: ' + filename, 'success');
            } catch (error) {
                console.error('Excel Export Error:', error);
                showToast('❌ Lỗi khi xuất Excel: ' + error.message, 'error');
            } finally {
                showLoading(false);
            }
        }
        
        function printDocument(type) {
            const printWindow = window.open('', '_blank');
            const info = appState.generalInfo;
            
            let content = `
                <!DOCTYPE html>
                <html>
                <head>
                    <title>In tài liệu</title>
                    <style>
                        body { font-family: 'Times New Roman', serif; padding: 20px; }
                        table { width: 100%; border-collapse: collapse; font-size: 10pt; }
                        th, td { border: 1px solid #000; padding: 5px; text-align: center; }
                        th { background: #f0f0f0; }
                        .header { margin-bottom: 20px; font-family: 'Times New Roman', serif; color: #000; }
                        .official-header { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; text-align: center; line-height: 1.35; }
                        .official-header p { margin: 0 0 4px; }
                        .official-title { grid-column: 1 / -1; margin-top: 12px; }
                        .official-title h2 { margin: 0 0 8px; font-size: 16pt; font-weight: 700; }
                        .official-title p { margin: 0 0 3px; font-size: 11pt; }
                        .footer { margin-top: 30px; display: flex; justify-content: space-between; font-family: 'Times New Roman', serif; }
                        @media print {
                            @page { size: landscape; margin: 10mm; }
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="official-header">
                            <div class="official-left">
                                <p>${info.soDucdao || 'SỞ GD&ĐT ...'}</p>
                                <p><strong>${info.truong || 'TRƯỜNG THPT ...'}</strong></p>
                            </div>
                            <div class="official-right">
                                <p><strong>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong></p>
                                <p><strong>Độc lập - Tự do - Hạnh phúc</strong></p>
                            </div>
                            <div class="official-title">
                                <h2>${type === 'matrix' ? 'MA TRẬN ĐỀ KIỂM TRA GIỮA KỲ I' : 'BẢN ĐẶC TẢ ĐỀ KIỂM TRA GIỮA KỲ I'}</h2>
                                <p><strong>MÔN: ${(info.monHoc || 'TIN HỌC').toUpperCase()} - LỚP ${info.khoiLop || '10'}</strong></p>
                                <p>Năm học: ${info.namHoc || '2026 - 2027'}</p>
                                <p>Thời gian làm bài: ${info.thoiGian || '45'} phút</p>
                            </div>
                        </div>
                    </div>
            `;
            
            const tableId = type === 'matrix' ? 'matrixTable' : 'specTable';
            const tableClone = document.getElementById(tableId).cloneNode(true);
            
            tableClone.querySelectorAll('select').forEach(select => {
                const text = document.createTextNode(select.options[select.selectedIndex]?.text || select.value || '');
                select.parentNode.replaceChild(text, select);
            });
            tableClone.querySelectorAll('input').forEach(input => {
                const text = document.createTextNode(input.value);
                input.parentNode.replaceChild(text, input);
            });
            
            tableClone.querySelectorAll('textarea').forEach(textarea => {
                const text = document.createTextNode(textarea.value);
                textarea.parentNode.replaceChild(text, textarea);
            });
            
            tableClone.querySelectorAll('button').forEach(btn => btn.remove());
            
            content += tableClone.outerHTML;
            
            content += `
                    <div class="footer">
                        <div></div>
                        <div style="text-align: center; min-width: 180px;">
                            <p><strong>Giáo viên ra đề</strong></p>
                            ${info.signatureData ? `<img src="${info.signatureData}" alt="Chữ ký giáo viên" style="display:block;width:180px;height:72px;object-fit:contain;margin:4px auto;">` : '<div style="height:72px;"></div>'}
                            <p>${info.tenGiaoVien || ''}</p>
                        </div>
                    </div>
                </body>
                </html>
            `;
            
            printWindow.document.write(content);
            printWindow.document.close();
            
            setTimeout(() => {
                printWindow.print();
            }, 500);
            
            logActivity('print', type, { type });
        }
        
        // ==================== WORD EXPORT MODULE ====================
        
        async function exportToWord(type) {
            if (appState.matrixData.topics.length === 0 && type === 'matrix') {
                showToast('❌ Vui lòng tạo ma trận đề trước', 'error');
                return;
            }
            if (appState.specificationData.rows.length === 0 && type === 'specification') {
                showToast('❌ Vui lòng tạo bản đặc tả trước', 'error');
                return;
            }
            
            showLoading(true);
            
            try {
                // Lấy thư viện Word từ đối tượng cửa sổ trước khi dùng
                const wordLib = window.docx;
                if (!wordLib || !wordLib.Document || !wordLib.Packer) {
                    throw new Error('Thư viện Word chưa sẵn sàng. Vui lòng tải lại trang rồi thử lại.');
                }
                const docx = wordLib;
                const info = appState.generalInfo;
                const sections = [];
                
                // Helper function to create paragraph
                function createParagraph(text, options = {}) {
                    return new docx.Paragraph({
                        text: text,
                        size: (options.size || 22) * 2,
                        bold: options.bold || false,
                        alignment: options.alignment || docx.AlignmentType.LEFT,
                        spacing: { line: 360 },
                        ...options
                    });
                }
                
                // Helper function to create table from data
                function createTable(data) {
                    const rows = data.map(rowData => {
                        return new docx.TableRow({
                            cells: rowData.map(cellData => {
                                return new docx.TableCell({
                                    children: [new docx.Paragraph({
                                        text: String(cellData || ''),
                                        size: 20,
                                        alignment: docx.AlignmentType.CENTER
                                    })],
                                    shading: { fill: cellData === 'TT' || cellData === 'Tổng' ? 'E0E0E0' : 'FFFFFF' }
                                });
                            })
                        });
                    });
                    
                    return new docx.Table({
                        rows: rows,
                        width: { size: 100, type: docx.WidthType.PERCENTAGE }
                    });
                }
                
                // Header
                const docSections = [];
                
                docSections.push(
                    createParagraph(info.soDucdao || 'Sở GD&ĐT', { size: 12 }),
                    createParagraph(info.truong || 'Trường THPT', { size: 12, bold: true }),
                    new docx.Paragraph({ text: '', spacing: { line: 240 } })
                );
                
                if (type === 'matrix' || type === 'all') {
                    docSections.push(
                        createParagraph('MA TRẬN ĐỀ KIỂM TRA ĐỊNH KỲ', { 
                            size: 16, 
                            bold: true, 
                            alignment: docx.AlignmentType.CENTER
                        }),
                        createParagraph(
                            `Môn: ${info.monHoc || ''} - Lớp ${info.khoiLop || ''} - ${info.kyKiemTra || ''} - Năm học: ${info.namHoc || ''}`, 
                            { size: 12, alignment: docx.AlignmentType.CENTER }
                        ),
                        createParagraph(
                            `Thời gian làm bài: ${info.thoiGian || ''} phút`, 
                            { size: 11, alignment: docx.AlignmentType.CENTER }
                        ),
                        new docx.Paragraph({ text: '', spacing: { line: 240 } })
                    );
                    
                    // Create matrix table data
                    const matrixHeaders = ['TT', 'Chủ đề/Chương', 'Nội dung', 'MC-B', 'MC-H', 'MC-VD', 'TF-B', 'TF-H', 'TF-VD', 'SA-B', 'SA-H', 'SA-VD', 'E-B', 'E-H', 'E-VD', 'Tổng', 'Điểm', '%'];
                    const matrixTableData = [matrixHeaders];
                    
                    appState.matrixData.topics.forEach((topic, topicIndex) => {
                        topic.contents.forEach((content, contentIndex) => {
                            const v = content.values;
                            const total = Object.values(v).reduce((a, b) => a + (parseInt(b) || 0), 0);
                            const score = total * 0.25;
                            const percent = score > 0 ? (score * 100 / 10).toFixed(1) : 0;
                            
                            matrixTableData.push([
                                contentIndex === 0 ? topicIndex + 1 : '',
                                contentIndex === 0 ? topic.name : '',
                                content.name,
                                v.mc1, v.mc2, v.mc3,
                                v.tf1, v.tf2, v.tf3,
                                v.sa1, v.sa2, v.sa3,
                                v.e1, v.e2, v.e3,
                                total, score.toFixed(2), percent + '%'
                            ]);
                        });
                    });
                    
                    docSections.push(createTable(matrixTableData));
                }
                
                if (type === 'specification' || type === 'all') {
                    if (type === 'all') {
                        docSections.push(
                            new docx.PageBreak(),
                            new docx.Paragraph({ text: '', spacing: { line: 360 } })
                        );
                    }
                    
                    docSections.push(
                        createParagraph(info.soDucdao || 'Sở GD&ĐT', { size: 12 }),
                        createParagraph(info.truong || 'Trường THPT', { size: 12, bold: true }),
                        new docx.Paragraph({ text: '', spacing: { line: 240 } }),
                        createParagraph('BẢN ĐẶC TẢ ĐỀ KIỂM TRA ĐỊNH KỲ', { 
                            size: 16, 
                            bold: true, 
                            alignment: docx.AlignmentType.CENTER
                        }),
                        createParagraph(
                            `Môn: ${info.monHoc || ''} - Lớp ${info.khoiLop || ''} - ${info.kyKiemTra || ''} - Năm học: ${info.namHoc || ''}`, 
                            { size: 12, alignment: docx.AlignmentType.CENTER }
                        ),
                        new docx.Paragraph({ text: '', spacing: { line: 240 } })
                    );
                    
                    // Create specification table data
                    const specHeaders = ['TT', 'Chủ đề', 'Nội dung', 'Yêu cầu', 'MC-B', 'MC-H', 'MC-VD', 'TF-B', 'TF-H', 'TF-VD', 'SA-B', 'SA-H', 'SA-VD', 'E-B', 'E-H', 'E-VD'];
                    const specTableData = [specHeaders];
                    
                    appState.specificationData.rows.forEach((row, index) => {
                        const v = row.values;
                        const req = row.requirements.biet || '';
                        specTableData.push([
                            index + 1,
                            row.topicName,
                            row.contentName,
                            req,
                            v.mc1, v.mc2, v.mc3,
                            v.tf1, v.tf2, v.tf3,
                            v.sa1, v.sa2, v.sa3,
                            v.e1, v.e2, v.e3
                        ]);
                    });
                    
                    docSections.push(createTable(specTableData));
                }
                
                // Add teacher name. The signature is intentionally omitted from Word export
                // because the browser may provide it as a data URL that the Word library
                // cannot always decode; the editable document must still be created reliably.
                docSections.push(new docx.Paragraph({ text: '', spacing: { line: 360 } }));
                docSections.push(new docx.Paragraph({
                    text: `Giáo viên ra đề: ${info.tenGiaoVien || ''}`,
                    alignment: docx.AlignmentType.RIGHT,
                    size: 22
                }));
                
                // Create a real editable .docx document
                const wordDocument = new wordLib.Document({
                    sections: [{ children: docSections }]
                });
                const wordBlob = await wordLib.Packer.toBlob(wordDocument);
                const filename = `CV7991_${type}_${info.monHoc || 'export'}_${Date.now()}.docx`;
                const url = window.URL.createObjectURL(wordBlob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                a.style.display = 'none';
                document.body.appendChild(a);
                a.click();
                setTimeout(() => {
                    window.URL.revokeObjectURL(url);
                    a.remove();
                }, 1000);
                
                // Log activity
                await logActivity('export', 'word', { type, filename: `CV7991_${type}.docx` });
                
                showToast('✅ Đã xuất Word thành công! File: CV7991_' + type + '.docx', 'success');
            } catch (error) {
                console.error('Word Export Error:', error);
                showToast('❌ Lỗi khi xuất Word: ' + error.message, 'error');
            } finally {
                showLoading(false);
            }
        }
        
        // ==================== INITIALIZATION ====================
        
        // Initialize app
        document.addEventListener('DOMContentLoaded', () => {
            loadState();
            
            // Initialize with empty matrix if none exists
            if (appState.matrixData.topics.length === 0) {
                // Don't auto-add topics, let user add them
            }
            
            renderMatrix();
            renderSpecification();
            renderGeneralMaterials();
            renderTemplateOptions();
            const systemFileInput = document.getElementById('systemFileInput');
            if (systemFileInput) systemFileInput.addEventListener('change', event => applyImportedSystemFile(event.target.files[0]));
            const materialsInput = document.getElementById('generalMaterialsInput');
            const materialsDropzone = document.getElementById('generalMaterialsDropzone');
            if (materialsInput && materialsDropzone) {
                materialsDropzone.addEventListener('click', () => materialsInput.click());
                materialsDropzone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') materialsInput.click(); });
                materialsInput.addEventListener('change', e => handleGeneralMaterials(e.target.files));
                materialsDropzone.addEventListener('dragover', e => { e.preventDefault(); materialsDropzone.classList.add('dragover'); });
                materialsDropzone.addEventListener('dragleave', () => materialsDropzone.classList.remove('dragover'));
                materialsDropzone.addEventListener('drop', e => { e.preventDefault(); materialsDropzone.classList.remove('dragover'); handleGeneralMaterials(e.dataTransfer.files); });
            }
            renderProjectsList();
            calculateMatrix();
            
            // Initialize Data SDK for activity logging
            initializeDataSDK();
            
            showToast('Chào mừng đến với công cụ tạo đề theo CV 7991!', 'info');
        });
        
        // ==================== DATA SDK INITIALIZATION ====================
        
        async function initializeDataSDK() {
            const handler = {
                onDataChanged(data) {
                    // Log activities to Canva Sheet
                    console.log('✓ Activity logged to Canva Sheet:', data.length, 'records');
                }
            };
            
            const result = await window.dataSdk.init(handler);
            if (result.isOk) {
                console.log('✓ Data SDK initialized successfully');
            } else {
                console.warn('⚠ Data SDK initialization failed:', result.error);
            }
        }
        
        // Log activity to Canva Sheet
        async function logActivity(actionType, entityType, data) {
            try {
                const result = await window.dataSdk.create({
                    id: `activity_${Date.now()}`,
                    action_type: actionType,
                    entity_type: entityType,
                    timestamp: new Date().toISOString(),
                    data: JSON.stringify(data).substring(0, 500)  // Limit data size
                });
                
                if (!result.isOk) {
                    console.warn('Activity log failed:', result.error);
                }
            } catch (e) {
                console.warn('Activity logging error:', e);
            }
        }
        
        // ==================== QUESTION GENERATION MODULE ====================
        
        function generateQuestions() {
            if (appState.matrixData.topics.length === 0) {
                showToast('Vui lòng tạo ma trận đề trước', 'error');
                return;
            }
            
            if (!appState.questionData) {
                appState.questionData = [];
            }
            
            appState.questionData = [];
            
            const questionTypes = ['multiple_choice', 'true_false', 'short_answer', 'essay'];
            const levels = ['Biết', 'Hiểu', 'Vận dụng'];
            const sampleQuestions = {
                'Biết': [
                    'Định nghĩa khái niệm nào trong bài học?',
                    'Liệt kê các thành phần của...',
                    'Nhắc lại công thức...',
                    'Kể tên những yếu tố...'
                ],
                'Hiểu': [
                    'Giải thích tại sao...?',
                    'Phân biệt giữa... và...?',
                    'Hãy mô tả quá trình...',
                    'Vì sao có sự khác biệt giữa...?'
                ],
                'Vận dụng': [
                    'Áp dụng kiến thức để giải quyết...',
                    'Sử dụng công thức để tính...',
                    'Phân tích tình huống... và đưa ra giải pháp',
                    'Dự đoán kết quả nếu...'
                ]
            };
            
            const answers = {
                'multiple_choice': ['A. Đáp án A', 'B. Đáp án B', 'C. Đáp án C', 'D. Đáp án D'],
                'true_false': ['Đúng', 'Sai'],
                'short_answer': ['Viết câu trả lời từ 1-3 dòng'],
                'essay': ['Viết bài tiểu luận từ 5-10 dòng']
            };
            
            let questionNum = 0;
            
            appState.matrixData.topics.forEach(topic => {
                topic.contents.forEach(content => {
                    levels.forEach((level, levelIdx) => {
                        // Generate MC questions
                        if (content.values[`mc${levelIdx + 1}`] > 0) {
                            for (let i = 0; i < content.values[`mc${levelIdx + 1}`]; i++) {
                                questionNum++;
                                appState.questionData.push({
                                    id: `q_${Date.now()}_${questionNum}`,
                                    number: questionNum,
                                    type: 'multiple_choice',
                                    level: level,
                                    topic: topic.name,
                                    content: content.name,
                                    text: sampleQuestions[level][Math.floor(Math.random() * sampleQuestions[level].length)],
                                    options: ['A. Lựa chọn A', 'B. Lựa chọn B', 'C. Lựa chọn C', 'D. Lựa chọn D'],
                                    answer: 'A',
                                    explanation: 'Giải thích chi tiết cho câu hỏi này...'
                                });
                            }
                        }
                        
                        // Generate TF questions
                        if (content.values[`tf${levelIdx + 1}`] > 0) {
                            for (let i = 0; i < content.values[`tf${levelIdx + 1}`]; i++) {
                                questionNum++;
                                appState.questionData.push({
                                    id: `q_${Date.now()}_${questionNum}`,
                                    number: questionNum,
                                    type: 'true_false',
                                    level: level,
                                    topic: topic.name,
                                    content: content.name,
                                    text: sampleQuestions[level][Math.floor(Math.random() * sampleQuestions[level].length)],
                                    answer: Math.random() > 0.5 ? 'Đúng' : 'Sai',
                                    explanation: 'Giải thích chi tiết cho câu hỏi này...'
                                });
                            }
                        }
                        
                        // Generate SA questions
                        if (content.values[`sa${levelIdx + 1}`] > 0) {
                            for (let i = 0; i < content.values[`sa${levelIdx + 1}`]; i++) {
                                questionNum++;
                                appState.questionData.push({
                                    id: `q_${Date.now()}_${questionNum}`,
                                    number: questionNum,
                                    type: 'short_answer',
                                    level: level,
                                    topic: topic.name,
                                    content: content.name,
                                    text: sampleQuestions[level][Math.floor(Math.random() * sampleQuestions[level].length)],
                                    answer: 'Câu trả lời mẫu (1-3 dòng)',
                                    explanation: 'Giải thích chi tiết cho câu hỏi này...'
                                });
                            }
                        }
                        
                        // Generate Essay questions
                        if (content.values[`e${levelIdx + 1}`] > 0) {
                            for (let i = 0; i < content.values[`e${levelIdx + 1}`]; i++) {
                                questionNum++;
                                appState.questionData.push({
                                    id: `q_${Date.now()}_${questionNum}`,
                                    number: questionNum,
                                    type: 'essay',
                                    level: level,
                                    topic: topic.name,
                                    content: content.name,
                                    text: sampleQuestions[level][Math.floor(Math.random() * sampleQuestions[level].length)],
                                    answer: 'Bài tiểu luận mẫu (5-10 dòng)',
                                    explanation: 'Tiêu chí chấm điểm...'
                                });
                            }
                        }
                    });
                });
            });
            
            renderQuestions();
            saveState();
            showToast(`Đã sinh ${questionNum} câu hỏi thành công!`, 'success');
        }
        
        function renderQuestions() {
            const tbody = document.getElementById('questionsBody');
            tbody.innerHTML = '';
            
            if (!appState.questionData || appState.questionData.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Chưa có câu hỏi. Hãy sinh câu hỏi từ ma trận đề.</td></tr>';
                return;
            }
            
            const typeNames = {
                'multiple_choice': 'Nhiều lựa chọn',
                'true_false': 'Đúng - Sai',
                'short_answer': 'Trả lời ngắn',
                'essay': 'Tự luận'
            };
            
            appState.questionData.forEach((question, idx) => {
                const tr = document.createElement('tr');
                let answerDisplay = question.answer;
                if (question.type === 'multiple_choice' && question.options) {
                    answerDisplay = `${question.answer}. ${question.options[question.answer.charCodeAt(0) - 65] || question.answer}`;
                }
                
                tr.innerHTML = `
                    <td>${idx + 1}</td>
                    <td>${typeNames[question.type] || question.type}</td>
                    <td><span class="badge bg-info">${question.level}</span></td>
                    <td title="${question.text}">${question.text.substring(0, 50)}...</td>
                    <td title="${question.answer}">${answerDisplay.substring(0, 30)}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary" onclick="editQuestion('${question.id}')">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteQuestion('${question.id}')">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
        
        function addQuestionManually() {
            const newQuestion = {
                id: `q_${Date.now()}`,
                number: (appState.questionData || []).length + 1,
                type: 'multiple_choice',
                level: 'Biết',
                topic: 'Chủ đề',
                content: 'Nội dung',
                text: 'Nhập nội dung câu hỏi',
                options: ['A. Lựa chọn A', 'B. Lựa chọn B', 'C. Lựa chọn C', 'D. Lựa chọn D'],
                answer: 'A',
                explanation: 'Giải thích'
            };
            
            if (!appState.questionData) {
                appState.questionData = [];
            }
            
            appState.questionData.push(newQuestion);
            renderQuestions();
            saveState();
            showToast('Đã thêm câu hỏi mới. Hãy chỉnh sửa thông tin.', 'info');
        }
        
        function editQuestion(questionId) {
            const question = appState.questionData.find(q => q.id === questionId);
            if (!question) return;
            
            const typeNames = {
                'multiple_choice': 'Nhiều lựa chọn',
                'true_false': 'Đúng - Sai',
                'short_answer': 'Trả lời ngắn',
                'essay': 'Tự luận'
            };
            
            let optionsHtml = '';
            if (question.type === 'multiple_choice' && question.options) {
                optionsHtml = `
                    <div class="mt-2">
                        <label class="form-label">Các lựa chọn:</label>
                        ${question.options.map((opt, idx) => `
                            <input type="text" class="form-control form-control-sm mb-1" value="${opt}" 
                                   onchange="appState.questionData.find(q => q.id === '${questionId}').options[${idx}] = this.value; saveState();">
                        `).join('')}
                    </div>
                `;
            }
            
            const modal = document.createElement('div');
            modal.className = 'modal d-block';
            modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
            modal.innerHTML = `
                <div class="modal-dialog modal-lg" style="margin-top: 30px;">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title">Chỉnh sửa câu hỏi #${question.number}</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">Nội dung câu hỏi:</label>
                                <textarea class="form-control" rows="3" id="editQuestionText">${question.text}</textarea>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <label class="form-label">Loại câu:</label>
                                    <select class="form-select form-select-sm" id="editQuestionType">
                                        <option value="multiple_choice" ${question.type === 'multiple_choice' ? 'selected' : ''}>Nhiều lựa chọn</option>
                                        <option value="true_false" ${question.type === 'true_false' ? 'selected' : ''}>Đúng - Sai</option>
                                        <option value="short_answer" ${question.type === 'short_answer' ? 'selected' : ''}>Trả lời ngắn</option>
                                        <option value="essay" ${question.type === 'essay' ? 'selected' : ''}>Tự luận</option>
                                    </select>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label">Mức độ:</label>
                                    <select class="form-select form-select-sm" id="editQuestionLevel">
                                        <option value="Biết" ${question.level === 'Biết' ? 'selected' : ''}>Biết</option>
                                        <option value="Hiểu" ${question.level === 'Hiểu' ? 'selected' : ''}>Hiểu</option>
                                        <option value="Vận dụng" ${question.level === 'Vận dụng' ? 'selected' : ''}>Vận dụng</option>
                                    </select>
                                </div>
                            </div>
                            ${optionsHtml}
                            <div class="mt-3">
                                <label class="form-label">Đáp án:</label>
                                <input type="text" class="form-control" id="editQuestionAnswer" value="${question.answer}">
                            </div>
                            <div class="mt-3">
                                <label class="form-label">Giải thích:</label>
                                <textarea class="form-control" rows="2" id="editQuestionExplain">${question.explanation}</textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Đóng</button>
                            <button type="button" class="btn btn-primary" onclick="saveEditedQuestion('${questionId}', this.closest('.modal'))">Lưu</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
        }
        
        function saveEditedQuestion(questionId, modal) {
            const question = appState.questionData.find(q => q.id === questionId);
            if (question) {
                question.text = document.getElementById('editQuestionText').value;
                question.type = document.getElementById('editQuestionType').value;
                question.level = document.getElementById('editQuestionLevel').value;
                question.answer = document.getElementById('editQuestionAnswer').value;
                question.explanation = document.getElementById('editQuestionExplain').value;
                
                renderQuestions();
                saveState();
                modal.remove();
                showToast('Đã cập nhật câu hỏi', 'success');
            }
        }
        
        function deleteQuestion(questionId) {
            appState.questionData = appState.questionData.filter(q => q.id !== questionId);
            renderQuestions();
            saveState();
            showToast('Đã xóa câu hỏi', 'info');
        }
        
        function saveQuestions() {
            saveState();
            showToast('Đã lưu câu hỏi thành công!', 'success');
        }
        
        // ==================== REVIEW OUTLINE MODULE ====================
        
        function generateReviewOutline() {
            if (appState.matrixData.topics.length === 0) {
                showToast('Vui lòng tạo ma trận đề trước', 'error');
                return;
            }
            
            if (!appState.reviewData) {
                appState.reviewData = {};
            }
            
            appState.reviewData = {
                topics: []
            };
            
            const keyKnowledge = {
                'Biết': ['Định nghĩa', 'Khái niệm cơ bản', 'Công thức cơ bản'],
                'Hiểu': ['Áp dụng công thức', 'Phân biệt các trường hợp', 'Mô tả quá trình'],
                'Vận dụng': ['Bài tập vận dụng', 'Tình huống thực tế', 'Bài toán phức tạp']
            };
            
            appState.matrixData.topics.forEach(topic => {
                const topicReview = {
                    name: topic.name,
                    keyKnowledge: [],
                    reviewQuestions: [],
                    applicationExercises: []
                };
                
                topic.contents.forEach(content => {
                    topicReview.keyKnowledge.push(`${content.name}: ${keyKnowledge['Hiểu'][Math.floor(Math.random() * keyKnowledge['Hiểu'].length)]}`);
                    
                    topicReview.reviewQuestions.push({
                        text: `Câu hỏi ôn tập về ${content.name}`,
                        answer: 'Xem giải thích chi tiết'
                    });
                    
                    topicReview.applicationExercises.push({
                        text: `Bài tập vận dụng: Áp dụng kiến thức về ${content.name} để giải quyết...`,
                        hint: 'Gợi ý: Sử dụng khái niệm về...'
                    });
                });
                
                appState.reviewData.topics.push(topicReview);
            });
            
            renderReviewOutline();
            saveState();
            showToast('Đã sinh đề cương ôn tập thành công!', 'success');
        }
        
        function renderReviewOutline() {
            const container = document.getElementById('reviewOutlineContainer');
            
            if (!appState.reviewData || appState.reviewData.topics.length === 0) {
                container.innerHTML = '<div class="alert alert-info">Chưa có đề cương ôn tập. Hãy sinh đề cương từ ma trận đề.</div>';
                return;
            }
            
            let html = '<div class="review-outline">';
            
            appState.reviewData.topics.forEach((topic, topicIdx) => {
                html += `
                    <div class="content-card mt-4">
                        <h4 class="border-bottom pb-2"><i class="bi bi-bookmark"></i> Chủ đề ${topicIdx + 1}: ${topic.name}</h4>
                        
                        <h5 class="mt-3 text-primary">Kiến thức trọng tâm:</h5>
                        <ul class="list-unstyled">
                            ${topic.keyKnowledge.map(kn => `<li class="mb-2"><i class="bi bi-check-circle-fill text-success"></i> ${kn}</li>`).join('')}
                        </ul>
                        
                        <h5 class="mt-3 text-primary">Câu hỏi ôn tập:</h5>
                        <div class="bg-light p-3 rounded">
                            ${topic.reviewQuestions.map((q, idx) => `
                                <div class="mb-3">
                                    <strong>Câu ${idx + 1}:</strong> ${q.text}<br>
                                    <small class="text-muted">Đáp án: ${q.answer}</small>
                                </div>
                            `).join('')}
                        </div>
                        
                        <h5 class="mt-3 text-primary">Bài tập vận dụng:</h5>
                        <div class="bg-light p-3 rounded">
                            ${topic.applicationExercises.map((e, idx) => `
                                <div class="mb-3">
                                    <strong>Bài ${idx + 1}:</strong> ${e.text}<br>
                                    <small class="text-muted">${e.hint}</small>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            });
            
            html += '</div>';
            container.innerHTML = html;
        }
        
        function saveReviewOutline() {
            saveState();
            showToast('Đã lưu đề cương ôn tập thành công!', 'success');
        }
        
        // ==================== PROJECT MANAGEMENT MODULE ====================
        
        function saveProject() {
            const projectName = document.getElementById('projectName').value.trim();
            const projectDesc = document.getElementById('projectDesc').value.trim();
            
            if (!projectName) {
                showToast('Vui lòng nhập tên dự án', 'error');
                return;
            }
            
            if (!appState.projects) {
                appState.projects = [];
            }
            
            const project = {
                id: `project_${Date.now()}`,
                name: projectName,
                description: projectDesc,
                createdAt: new Date().toISOString(),
                data: {
                    generalInfo: appState.generalInfo,
                    matrixData: appState.matrixData,
                    specificationData: appState.specificationData,
                    questionData: appState.questionData,
                    reviewData: appState.reviewData,
                    uploadedFiles: appState.uploadedFiles.map(f => ({
                        id: f.id,
                        name: f.name,
                        type: f.type,
                        size: f.size
                    }))
                }
            };
            
            // Check if project with same name exists
            const existingIndex = appState.projects.findIndex(p => p.name === projectName);
            if (existingIndex >= 0) {
                appState.projects[existingIndex] = project;
                showToast('Đã cập nhật dự án thành công!', 'success');
            } else {
                appState.projects.push(project);
                showToast('Đã lưu dự án thành công!', 'success');
            }
            
            saveState();
            document.getElementById('projectName').value = '';
            document.getElementById('projectDesc').value = '';
            renderProjectsList();
        }
        
        function renderProjectsList() {
            const projectsList = document.getElementById('projectsList');
            projectsList.innerHTML = '';
            
            if (!appState.projects || appState.projects.length === 0) {
                projectsList.innerHTML = '<p class="text-muted text-center py-4">Chưa có dự án nào được lưu</p>';
                return;
            }
            
            appState.projects.forEach(project => {
                const date = new Date(project.createdAt);
                const dateStr = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
                
                const item = document.createElement('div');
                item.className = 'list-group-item';
                item.innerHTML = `
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h6 class="mb-1"><i class="bi bi-folder"></i> ${project.name}</h6>
                            <small class="text-muted">${project.description || 'Không có mô tả'}</small><br>
                            <small class="text-muted">Ngày tạo: ${dateStr}</small>
                        </div>
                        <div class="btn-group btn-group-sm" role="group">
                            <button class="btn btn-outline-primary" onclick="loadProject('${project.id}')" title="Tải dự án">
                                <i class="bi bi-download"></i>
                            </button>
                            <button class="btn btn-outline-danger" onclick="deleteProject('${project.id}')" title="Xóa dự án">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
                projectsList.appendChild(item);
            });
        }
        
        function loadProject(projectId) {
            const project = appState.projects.find(p => p.id === projectId);
            if (!project) return;
            
            // Load project data
            appState.generalInfo = project.data.generalInfo || {};
            appState.matrixData = project.data.matrixData || { topics: [] };
            appState.specificationData = project.data.specificationData || { rows: [] };
            appState.questionData = project.data.questionData || [];
            appState.reviewData = project.data.reviewData || {};
            
            // Restore UI
            restoreUI();
            
            // Show general section
            showSection('general');
            
            showToast(`Đã tải dự án "${project.name}" thành công!`, 'success');
        }
        
        function deleteProject(projectId) {
            appState.projects = appState.projects.filter(p => p.id !== projectId);
            saveState();
            renderProjectsList();
            showToast('Đã xóa dự án', 'info');
        }
        
        function clearAllProjects() {
            if (confirm('Bạn có chắc chắn muốn xóa tất cả dự án? Hành động này không thể hoàn tác.')) {
                appState.projects = [];
                saveState();
                renderProjectsList();
                showToast('Đã xóa tất cả dự án', 'info');
            }
        }
    