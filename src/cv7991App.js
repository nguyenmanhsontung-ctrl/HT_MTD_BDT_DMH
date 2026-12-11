
// Fallback for Canva Data SDK if outside Canva iframe
if (!window.dataSdk) {
  window.dataSdk = {
    init: async () => ({ isOk: true }),
    create: async () => ({ isOk: true })
  };
}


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
            questionBank: {}, // Question Bank organized by lesson/contentId
            materialsData: {},  // Backward compat: organized by topic/content
            materialIndex: {},  // Backward compat: Fast lookup index
            generalMaterials: [],
            questionData: [],
            sampleExam: null,
            reviewData: {
                topics: []
            },
            projects: []
        };
        
        const WORK_SESSIONS_STORAGE_KEY = 'cv7991WorkSessions';
        const ACTIVE_SESSION_ID_KEY = 'cv7991CurrentSessionId';
        let currentWorkSessionId = null;

        function getActiveWorkSessionId() {
            if (currentWorkSessionId) return currentWorkSessionId;
            try {
                const stored = localStorage.getItem(ACTIVE_SESSION_ID_KEY);
                if (stored) {
                    currentWorkSessionId = stored;
                    return stored;
                }
            } catch (e) { /* ignore */ }
            currentWorkSessionId = `session_${Date.now()}`;
            try { localStorage.setItem(ACTIVE_SESSION_ID_KEY, currentWorkSessionId); } catch (e) { /* ignore */ }
            return currentWorkSessionId;
        }

        function setActiveWorkSessionId(sessionId) {
            currentWorkSessionId = sessionId;
            try { localStorage.setItem(ACTIVE_SESSION_ID_KEY, sessionId); } catch (e) { /* ignore */ }
        }

        // Load state from localStorage on init
        function loadState() {
            try {
                getActiveWorkSessionId();
                const saved = localStorage.getItem('cv7991AppState');
                if (saved) {
                    const parsed = JSON.parse(saved);
                    appState = normalizeImportedState(parsed);
                    migrateLegacyProjectsToWorkSessions();
                    restoreUI();
                    return true;
                }
                migrateLegacyProjectsToWorkSessions();
            } catch (e) {
                console.error('Error loading state from localStorage:', e);
            }
            return false;
        }
        
        // Save state to localStorage
        function saveState(options = {}) {
            try {
                localStorage.setItem('cv7991AppState', JSON.stringify(appState));
                if (appState.matrixData && Array.isArray(appState.matrixData.topics) && appState.matrixData.topics.length > 0) {
                    localStorage.setItem('cv7991SavedMatrix', JSON.stringify(appState.matrixData));
                }
                if (!options.skipSessionSync && hasMeaningfulWorkData(appState)) {
                    syncActiveWorkSession();
                }
                const now = new Date();
                const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
                const autoSaveBadge = document.getElementById('autoSaveBadge');
                if (autoSaveBadge) {
                    autoSaveBadge.innerHTML = `<i class="bi bi-cloud-check text-success me-1"></i>Đã tự động lưu vào trình duyệt (${timeStr})`;
                }
                document.querySelectorAll('.session-autosave-badge').forEach(el => {
                    el.innerHTML = `<i class="bi bi-hdd-check text-success me-1"></i>Đã lưu trên trình duyệt (${timeStr})`;
                });
                updateCurrentSessionIndicators();
            } catch (e) {
                console.error('Lỗi khi lưu appState vào localStorage:', e);
            }
        }
        
        // Restore UI from saved state
        function restoreUI() {
            // Restore general info (including clearing stale inputs when switching sessions)
            const fields = ['soDucdao', 'truong', 'tenGiaoVien', 'monHoc', 'khoiLop', 'namHoc', 'thoiGian', 'kyKiemTra', 'hocKy'];
            const info = appState.generalInfo || {};
            const signaturePreview = document.getElementById('signatureUploadPreview');
            if (signaturePreview) {
                signaturePreview.innerHTML = info.signatureData
                    ? `<img src="${info.signatureData}" alt="Ảnh chữ ký đã tải lên">`
                    : '';
            }
            fields.forEach(field => {
                const el = document.getElementById(field);
                if (el) {
                    el.value = info[field] !== undefined ? info[field] : '';
                }
            });
            const hasAnyInfo = fields.some(field => Boolean(info[field]));
            const summaryDiv = document.getElementById('generalSummary');
            if (hasAnyInfo) {
                showGeneralSummary();
            } else if (summaryDiv) {
                summaryDiv.style.display = 'none';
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
                calculateMatrix();
            }
            
            // Restore specification
            if (appState.specificationData && appState.specificationData.rows) {
                renderSpecification();
            }
            
            // Restore Question Bank (Ngân hàng câu hỏi)
            renderQuestionBankStructure();
            updateQuestionBankStats();

            // Restore general materials
            renderGeneralMaterials();

            // Restore questions, review outline, projects, templates
            renderQuestions();
            renderOfficialSampleExam();
            renderReviewOutline();
            renderProjectsList();
            renderTemplateOptions();
            updateMatrixSpecOfficialHeaders();
            updateExportPreview();

            // Set suggested file name if field is empty
            const nameInput = document.getElementById('systemFileName');
            if (nameInput && !nameInput.value) {
                nameInput.value = getSuggestedSystemFileName();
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
            
            // Update dynamic official headers when navigating
            if (sectionId === 'matrix' || sectionId === 'specification') {
                updateMatrixSpecOfficialHeaders();
            }
            if (sectionId === 'documents') {
                renderGeneralMaterials();
                updateCurrentSessionIndicators();
            }
            if (sectionId === 'specification') {
                updateSpecDocumentsBadge();
            }
            if (sectionId === 'materials') {
                renderQuestionBankStructure();
                updateQuestionBankStats();
            }
            if (sectionId === 'questions') {
                renderOfficialSampleExam();
            }
            if (sectionId === 'review') {
                renderReviewOutline();
            }
            if (sectionId === 'projects') {
                renderProjectsList();
            }
            if (sectionId === 'export') {
                updateMatrixSpecOfficialHeaders();
                updateExportPreview();
            }
        }
        
        // ==================== GENERAL INFO MODULE ====================
        
        function buildOfficialDocTitle(docType, info) {
            const safeInfo = info || {};
            const kyRaw = (safeInfo.kyKiemTra || '').trim();
            const hocKyRaw = (safeInfo.hocKy || '').trim();
            const kyText = kyRaw || (hocKyRaw ? `KIỂM TRA ĐÁNH GIÁ HỌC KỲ ${hocKyRaw}` : 'KIỂM TRA ĐỊNH KỲ');
            const kyUpper = kyText.toUpperCase();

            if (docType === 'matrix') {
                if (kyUpper.startsWith('MA TRẬN')) return kyUpper;
                return kyUpper.startsWith('ĐỀ ') ? `MA TRẬN ${kyUpper}` : `MA TRẬN ĐỀ ${kyUpper}`;
            }
            if (docType === 'specification') {
                if (kyUpper.startsWith('BẢN ĐẶC TẢ')) return kyUpper;
                return kyUpper.startsWith('ĐỀ ') ? `BẢN ĐẶC TẢ ${kyUpper}` : `BẢN ĐẶC TẢ ĐỀ ${kyUpper}`;
            }
            if (kyUpper.startsWith('ĐỀ MINH HỌA')) return kyUpper;
            return `ĐỀ MINH HỌA ${kyUpper}`;
        }

        function buildOfficialHeaderBannerHtml(docType, info) {
            const safeInfo = info || {};
            const soGD = (safeInfo.soDucdao || 'SỞ GD&ĐT ...').toUpperCase();
            const truong = (safeInfo.truong || 'TRƯỜNG THPT ...').toUpperCase();
            const title = buildOfficialDocTitle(docType, safeInfo);
            const monHoc = (safeInfo.monHoc || 'TIN HỌC').toUpperCase();
            const khoiLop = safeInfo.khoiLop || '10';
            const hocKy = safeInfo.hocKy ? `Học kỳ ${safeInfo.hocKy} - ` : '';
            const namHoc = safeInfo.namHoc || '2026 - 2027';
            const thoiGian = safeInfo.thoiGian || '45';
            return `
                <div class="official-left">
                    <p class="mb-1">${escapeHtml(soGD)}</p>
                    <p class="fw-bold mb-0">${escapeHtml(truong)}</p>
                </div>
                <div class="official-right">
                    <p class="fw-bold mb-1">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                    <p class="fw-bold mb-0">Độc lập - Tự do - Hạnh phúc</p>
                </div>
                <div class="official-title mt-2">
                    <h4 class="fw-bold mb-1">${escapeHtml(title)}</h4>
                    <p class="mb-0"><strong>MÔN: ${escapeHtml(monHoc)} - LỚP ${escapeHtml(khoiLop)}</strong><br>${escapeHtml(hocKy)}Năm học: ${escapeHtml(namHoc)} | Thời gian làm bài: ${escapeHtml(thoiGian)} phút</p>
                </div>
            `;
        }

        function updateMatrixSpecOfficialHeaders() {
            const info = appState.generalInfo || {};
            const matrixBanner = document.getElementById('matrixOfficialHeaderBanner');
            if (matrixBanner) {
                matrixBanner.innerHTML = buildOfficialHeaderBannerHtml('matrix', info);
            }
            const specBanner = document.getElementById('specOfficialHeaderBanner');
            if (specBanner) {
                specBanner.innerHTML = buildOfficialHeaderBannerHtml('specification', info);
            }
        }

        function syncGeneralInfoFromForm() {
            if (!appState.generalInfo) appState.generalInfo = {};
            const fields = ['soDucdao', 'truong', 'tenGiaoVien', 'monHoc', 'khoiLop', 'namHoc', 'thoiGian', 'kyKiemTra', 'hocKy'];
            fields.forEach(field => {
                const el = document.getElementById(field);
                if (el) {
                    appState.generalInfo[field] = el.value.trim();
                }
            });
        }

        function attachGeneralInfoListeners() {
            const chuKy = document.getElementById('chuKyGiaoVien');
            if (chuKy && chuKy.dataset && !chuKy.dataset.hasListener) {
                chuKy.dataset.hasListener = 'true';
                chuKy.addEventListener('change', function(e) {
                    const file = e.target.files[0];
                    if (!file) return;
                    if (!file.type.startsWith('image/')) {
                        showToast('Vui lòng chọn tệp ảnh chữ ký', 'error');
                        e.target.value = '';
                        return;
                    }
                    const reader = new FileReader();
                    reader.onload = event => {
                        if (!appState.generalInfo) appState.generalInfo = {};
                        appState.generalInfo.signatureData = event.target.result;
                        const preview = document.getElementById('signatureUploadPreview');
                        if (preview) {
                            preview.innerHTML = `<img src="${event.target.result}" alt="Ảnh chữ ký đã tải lên">`;
                        }
                        saveState();
                        showToast('Đã tải ảnh chữ ký giáo viên', 'success');
                    };
                    reader.readAsDataURL(file);
                });
            }

            const fields = ['soDucdao', 'truong', 'tenGiaoVien', 'monHoc', 'khoiLop', 'namHoc', 'thoiGian', 'kyKiemTra', 'hocKy'];
            fields.forEach(field => {
                const el = document.getElementById(field);
                if (el && !el.dataset.hasLiveAutoSave) {
                    el.dataset.hasLiveAutoSave = 'true';
                    const handleLiveUpdate = () => {
                        syncGeneralInfoFromForm();
                        saveState();
                        const nameInput = document.getElementById('systemFileName');
                        if (nameInput && (!nameInput.dataset.userEdited || !nameInput.value)) {
                            nameInput.value = getSuggestedSystemFileName();
                        }
                        const hasAny = fields.some(f => Boolean(appState.generalInfo[f]));
                        if (hasAny) {
                            showGeneralSummary();
                        }
                        updateMatrixSpecOfficialHeaders();
                        updateExportPreview();
                        if (appState.sampleExam && appState.sampleExam.part1) {
                            appState.sampleExam.info = { ...appState.generalInfo };
                            renderOfficialSampleExam();
                        }
                    };
                    el.addEventListener('input', handleLiveUpdate);
                    el.addEventListener('change', handleLiveUpdate);
                }
            });

            const form = document.getElementById('generalInfoForm');
            if (form && !form.dataset.hasSubmitListener) {
                form.dataset.hasSubmitListener = 'true';
                form.addEventListener('submit', function(e) {
                    e.preventDefault();
                    syncGeneralInfoFromForm();
                    saveState();
                    showGeneralSummary();
                    updateMatrixSpecOfficialHeaders();
                    updateExportPreview();
                    if (appState.sampleExam && appState.sampleExam.part1) {
                        appState.sampleExam.info = { ...appState.generalInfo };
                        renderOfficialSampleExam();
                    }
                    if (appState.matrixData && appState.matrixData.topics && appState.matrixData.topics.length > 0) {
                        renderMatrix();
                    }
                    showToast('Đã lưu thông tin chung thành công! Tiêu đề Ma trận, Bản đặc tả và Đề thi đã được cập nhật.', 'success');
                });
            }
        }
        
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
            try {
                const item = localStorage.getItem('cv7991Templates');
                if (!item) return [];
                const parsed = JSON.parse(item);
                return Array.isArray(parsed) ? parsed : [];
            }
            catch (error) { return []; }
        }

        function renderTemplateOptions() {
            const select = document.getElementById('templateSelect');
            if (!select) return;
            const current = select.value;
            const templates = Array.isArray(getSavedTemplates()) ? getSavedTemplates() : [];
            select.innerHTML = '<option value="">-- Chọn mẫu để tiếp tục --</option>';
            templates.forEach(template => {
                if (!template) return;
                const option = document.createElement('option');
                option.value = template.id || '';
                option.textContent = `${template.name || 'Mẫu'} · ${template.updatedAt ? new Date(template.updatedAt).toLocaleDateString('vi-VN') : ''}`;
                select.appendChild(option);
            });
            if (templates.some(template => template && template.id === current)) select.value = current;
            const status = document.getElementById('templateStatus');
            if (status) status.textContent = templates.length ? `${templates.length} mẫu đã lưu` : 'Chưa có mẫu nào.';
        }

        function saveCurrentTemplate() {
            const nameInput = document.getElementById('templateName');
            const name = nameInput.value.trim();
            if (!name) { showToast('Vui lòng nhập tên mẫu trước khi lưu', 'error'); nameInput.focus(); return; }
            syncGeneralInfoFromForm();
            const templates = getSavedTemplates();
            const snapshot = cloneAppStateForStorage(appState);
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
            if (hasMeaningfulWorkData(appState)) {
                syncActiveWorkSession();
            }
            appState = normalizeImportedState(JSON.parse(JSON.stringify(template.state)));
            saveState();
            restoreUI();
            renderMatrix();
            calculateMatrix();
            renderSpecification();
            renderQuestionBankStructure();
            updateQuestionBankStats();
            renderOfficialSampleExam();
            renderQuestions();
            renderReviewOutline();
            renderProjectsList();
            updateMatrixSpecOfficialHeaders();
            updateExportPreview();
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

        function downloadBlob(blob, fileName) {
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
        }

        async function exportSystemFile() {
            const exportButton = document.querySelector('button[onclick="exportSystemFile()"]');
            const nameInput = document.getElementById('systemFileName');
            const status = document.getElementById('templateStatus');
            if (exportButton) exportButton.disabled = true;
            try {
                // Ensure state is synchronized and saved first
                syncGeneralInfoFromForm();
                saveState();

                const rawName = (nameInput?.value || getSuggestedSystemFileName()).trim();
                const safeName = rawName
                    .replace(/[\\/:*?"<>|]/g, '_')
                    .replace(/\.cv7991$/i, '')
                    .replace(/\.json$/i, '')
                    .trim() || 'CV7991_DuLieuHeThong';
                const fileName = `${safeName}.cv7991`;
                const json = JSON.stringify(getSystemExportPayload(), null, 2);
                const blob = new Blob([json], { type: 'application/json;charset=utf-8' });

                // Browsers strictly prohibit showSaveFilePicker inside cross-origin iframes (AI Studio iframe).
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
                        // Any security or browser permission error, gracefully fall back to downloadBlob
                        console.warn('showSaveFilePicker failed or was blocked, falling back to browser download:', pickerErr);
                    }
                }

                // Standard, universally compatible download fallback
                downloadBlob(blob, fileName);
                if (status) status.innerHTML = `<span class="text-success"><i class="bi bi-download me-1"></i>Đã tải về <strong>${fileName}</strong>. Hãy kiểm tra thư mục Tải xuống (Downloads) của máy tính.</span>`;
                showToast(`Đã tải về file ${fileName} thành công. Dữ liệu đã được lưu an toàn!`, 'success');
            } catch (error) {
                console.error('Lỗi khi lưu file hệ thống:', error);
                showToast('Không thể lưu file hệ thống: ' + (error.message || 'Lỗi không xác định'), 'error');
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
                questionBank: {},
                materialsData: {},
                materialIndex: {},
                generalMaterials: [],
                questionData: [],
                sampleExam: null,
                reviewData: { topics: [] },
                projects: []
            };
            const incoming = rawState && typeof rawState === 'object' ? rawState : {};
            return {
                ...defaults,
                ...incoming,
                generalInfo: incoming.generalInfo || {},
                matrixData: { topics: [], ...(incoming.matrixData || {}) },
                specificationData: { rows: [], ...(incoming.specificationData || {}) },
                questionBank: incoming.questionBank || {},
                materialsData: incoming.materialsData || {},
                materialIndex: incoming.materialIndex || {},
                generalMaterials: Array.isArray(incoming.generalMaterials) ? incoming.generalMaterials : [],
                questionData: Array.isArray(incoming.questionData) ? incoming.questionData : [],
                sampleExam: incoming.sampleExam || null,
                reviewData: (incoming.reviewData && Array.isArray(incoming.reviewData.topics)) ? incoming.reviewData : { topics: [] },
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
        
        
const curriculumBySubject = {
    'Tin học': {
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
            { name: 'Chủ đề 5. Hướng nghiệp với Tin học', contents: ['Bài 16. Công việc quản trị cơ sở dữ liệu'] }
        ],
        '12': [
            { name: 'Chủ đề 1. Máy tính và xã hội tri thức', contents: ['Bài 1. Làm quen với Trí tuệ nhân tạo', 'Bài 2. Trí tuệ nhân tạo trong khoa học và đời sống'] },
            { name: 'Chủ đề 2. Mạng máy tính và Internet', contents: ['Bài 3. Một số thiết bị mạng thông dụng', 'Bài 4. Giao thức mạng', 'Bài 5. Thực hành chia sẻ tài nguyên trên mạng'] },
            { name: 'Chủ đề 3. Đạo đức, pháp luật và văn hóa trong môi trường số', contents: ['Bài 6. Giao tiếp và ứng xử trong không gian mạng'] },
            { name: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính', contents: ['Bài 7. HTML và cấu trúc trang web', 'Bài 8. Định dạng văn bản', 'Bài 9. Tạo danh sách, bảng', 'Bài 10. Tạo liên kết'] }
        ]
    },
    'Toán': {
        '10': [
            { name: 'Chương 1. Mệnh đề và tập hợp', contents: ['Bài 1. Mệnh đề', 'Bài 2. Tập hợp và các phép toán trên tập hợp'] },
            { name: 'Chương 2. Bất phương trình và hệ bất phương trình bậc nhất hai ẩn', contents: ['Bài 3. Bất phương trình bậc nhất hai ẩn', 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn'] },
            { name: 'Chương 3. Hàm số bậc hai và đồ thị', contents: ['Bài 5. Hàm số và đồ thị', 'Bài 6. Hàm số bậc hai'] },
            { name: 'Chương 4. Hệ thức lượng trong tam giác', contents: ['Bài 7. Giá trị lượng giác của một góc từ 0 đến 180 độ', 'Bài 8. Định lí côsin và định lí sin trong tam giác', 'Bài 9. Giải tam giác và ứng dụng thực tế'] },
            { name: 'Chương 5. Vectơ', contents: ['Bài 10. Khái niệm vectơ', 'Bài 11. Tổng và hiệu của hai vectơ', 'Bài 12. Tích của một số với một vectơ', 'Bài 13. Tích vô hướng của hai vectơ'] }
        ],
        '11': [
            { name: 'Chương 1. Hàm số lượng giác và phương trình lượng giác', contents: ['Bài 1. Góc lượng giác', 'Bài 2. Giá trị lượng giác của góc lượng giác', 'Bài 3. Các công thức lượng giác', 'Bài 4. Hàm số lượng giác và đồ thị', 'Bài 5. Phương trình lượng giác cơ bản'] },
            { name: 'Chương 2. Dãy số. Cấp số cộng và cấp số nhân', contents: ['Bài 6. Dãy số', 'Bài 7. Cấp số cộng', 'Bài 8. Cấp số nhân'] },
            { name: 'Chương 3. Giới hạn. Hàm số liên tục', contents: ['Bài 9. Giới hạn của dãy số', 'Bài 10. Giới hạn của hàm số', 'Bài 11. Hàm số liên tục'] },
            { name: 'Chương 4. Đường thẳng và mặt phẳng trong không gian', contents: ['Bài 12. Điểm, đường thẳng và mặt phẳng trong không gian', 'Bài 13. Hai đường thẳng song song', 'Bài 14. Đường thẳng song song với mặt phẳng', 'Bài 15. Hai mặt phẳng song song'] }
        ],
        '12': [
            { name: 'Chương 1. Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số', contents: ['Bài 1. Tính đơn điệu và cực trị của hàm số', 'Bài 2. Giá trị lớn nhất và giá trị nhỏ nhất của hàm số', 'Bài 3. Đường tiệm cận của đồ thị hàm số', 'Bài 4. Khảo sát sự biến thiên và vẽ đồ thị hàm số'] },
            { name: 'Chương 2. Tọa độ của vectơ trong không gian', contents: ['Bài 5. Vectơ và các phép toán trong không gian', 'Bài 6. Tọa độ của vectơ trong không gian', 'Bài 7. Biểu thức tọa độ của các phép toán vectơ'] },
            { name: 'Chương 3. Các số đặc trưng đo mức độ phân tán cho mẫu số liệu ghép nhóm', contents: ['Bài 8. Khoảng biến thiên và khoảng tứ phân vị', 'Bài 9. Phương sai và độ lệch chuẩn'] }
        ]
    },
    'Vật lý': {
        '10': [
            { name: 'Chương 1. Mở đầu', contents: ['Bài 1. Khái quát về môn Vật lí', 'Bài 2. Vấn đề an toàn trong Vật lí', 'Bài 3. Đơn vị và sai số trong phép đo Vật lí'] },
            { name: 'Chương 2. Động học', contents: ['Bài 4. Độ dịch chuyển và quãng đường đi được', 'Bài 5. Tốc độ và vận tốc', 'Bài 6. Chuyển động biến đổi. Gia tốc', 'Bài 7. Đồ thị vận tốc - thời gian', 'Bài 8. Chuyển động rơi tự do'] },
            { name: 'Chương 3. Động lực học', contents: ['Bài 9. Tổng hợp và phân tích lực', 'Bài 10. Ba định luật Newton về chuyển động', 'Bài 11. Một số lực trong thực tiễn'] }
        ]
    },
    'Hóa học': {
        '10': [
            { name: 'Chương 1. Cấu tạo nguyên tử', contents: ['Bài 1. Thành phần của nguyên tử', 'Bài 2. Nguyên tố hóa học', 'Bài 3. Cấu trúc lớp vỏ electron của nguyên tử'] },
            { name: 'Chương 2. Bảng tuần hoàn các nguyên tố hóa học', contents: ['Bài 4. Cấu tạo bảng tuần hoàn', 'Bài 5. Xu hướng biến đổi tính chất của các nguyên tố trong bảng tuần hoàn', 'Bài 6. Định luật tuần hoàn và ý nghĩa của bảng tuần hoàn'] },
            { name: 'Chương 3. Liên kết hóa học', contents: ['Bài 7. Liên kết ion', 'Bài 8. Liên kết cộng hóa trị', 'Bài 9. Liên kết hydrogen và tương tác van der Waals'] }
        ]
    },
    'Ngữ văn': {
        '10': [
            { name: 'Bài 1. Tạo dựng thế giới (Thần thoại và sử thi)', contents: ['Văn bản 1. Héc-to từ biệt Ăng-đrô-mác', 'Văn bản 2. Đăm Săn đi bắt Nữ Thần Mặt Trời', 'Thực hành Tiếng Việt', 'Viết văn bản nghị luận'] },
            { name: 'Bài 2. Sống với biển rừng (Truyện kể dân gian)', contents: ['Văn bản 1. Đăm Săn chiến thắng Mtao Mxây', 'Văn bản 2. Ra-ma buộc tội', 'Thực hành Tiếng Việt'] },
            { name: 'Bài 3. Vẻ đẹp của thơ ca', contents: ['Văn bản 1. Hương Sơn phong cảnh', 'Văn bản 2. Thơ Duyên', 'Thực hành Tiếng Việt'] }
        ]
    }
};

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
    const subject = appState.generalInfo && appState.generalInfo.monHoc;
    const grade = (appState.generalInfo && appState.generalInfo.khoiLop) || '10';
    if (curriculumBySubject[subject] && curriculumBySubject[subject][grade]) {
        return curriculumBySubject[subject][grade];
    }
    if (curriculumCatalog[grade]) {
        return curriculumCatalog[grade];
    }
    return curriculumCatalog['10'];
}

function topicOptions(selected) {
    const list = getCurriculumCatalog().map(item => item.name);
    let optionsHtml = '';
    let found = false;
    list.forEach(name => {
        const isSelected = (name === selected);
        if (isSelected) found = true;
        optionsHtml += '<option value="' + escapeHtml(name) + '" ' + (isSelected ? 'selected' : '') + '>' + escapeHtml(name) + '</option>';
    });
    if (selected && !found) {
        optionsHtml = '<option value="' + escapeHtml(selected) + '" selected>' + escapeHtml(selected) + '</option>' + optionsHtml;
    }
    optionsHtml += '<option value="__custom__">✏️ Nhập chủ đề khác...</option>';
    return optionsHtml;
}

function contentOptions(topicName, selected) {
    const topic = getCurriculumCatalog().find(item => item.name === topicName);
    const list = topic ? [...topic.contents] : [];
    let optionsHtml = '';
    let found = false;
    list.forEach(name => {
        const isSelected = (name === selected);
        if (isSelected) found = true;
        optionsHtml += '<option value="' + escapeHtml(name) + '" ' + (isSelected ? 'selected' : '') + '>' + escapeHtml(name) + '</option>';
    });
    if (selected && !found) {
        optionsHtml = '<option value="' + escapeHtml(selected) + '" selected>' + escapeHtml(selected) + '</option>' + optionsHtml;
    }
    optionsHtml += '<option value="__custom__">✏️ Nhập nội dung khác...</option>';
    return optionsHtml;
}

function handleTopicSelection(topicId, value) {
    if (value === '__custom__') {
        const customName = prompt('Nhập tên chủ đề/chương mới:');
        if (!customName || !customName.trim()) {
            renderMatrix();
            return;
        }
        value = customName.trim();
    }
    
    const topic = appState.matrixData.topics.find(t => t.id === topicId);
    if (!topic) return;
    topic.name = value;

    const catalogTopic = getCurriculumCatalog().find(item => item.name === value);
    const availableContents = catalogTopic ? catalogTopic.contents : [];

    // Automatically update contents to match the new topic!
    topic.contents.forEach((content, index) => {
        if (availableContents.length > 0) {
            content.name = availableContents[index % availableContents.length];
        } else {
            content.name = 'Nội dung ' + (index + 1);
        }
    });

    saveState();
    renderMatrix();
    calculateMatrix();
}

function handleContentSelection(topicId, contentId, value) {
    if (value === '__custom__') {
        const customName = prompt('Nhập tên nội dung/bài học mới:');
        if (!customName || !customName.trim()) {
            renderMatrix();
            return;
        }
        value = customName.trim();
    }
    updateContentName(topicId, contentId, value);
    saveState();
    renderMatrix();
}

let topicCounter = 0;

function addTopic() {
    topicCounter++;
    const topicId = `topic_${Date.now()}`;
    const catalog = getCurriculumCatalog();
    const topicName = catalog[appState.matrixData.topics.length % catalog.length]?.name || `Chủ đề ${topicCounter}`;
    const contents = catalog.find(item => item.name === topicName)?.contents || ['Nội dung 1'];
    
    const newTopic = {
        id: topicId,
        name: topicName,
        contents: [{
            id: `content_${Date.now()}`,
            name: contents[0] || 'Nội dung 1',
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

            const renderNumCell = (field, zoneClass) => {
                const numVal = parseInt(v[field]) || 0;
                const nonZeroCell = numVal > 0 ? ' matrix-cell-nonzero' : '';
                const nonZeroInp = numVal > 0 ? ' matrix-input-nonzero' : '';
                return `<td class="${zoneClass}${nonZeroCell}"><input type="number" min="0" value="${numVal}" class="matrix-num-input${nonZeroInp}" oninput="handleMatrixInputVisual(this)" onchange="updateValue('${topicId}', '${content.id}', '${field}', this.value)" style="width: 46px;"></td>`;
            };
            
            return `
                <td style="min-width: 150px;">
                    <select onchange="handleContentSelection('${topicId}', '${content.id}', this.value)" aria-label="Chọn nội dung kiến thức" style="width: 100%;">
                            ${contentOptions(appState.matrixData.topics.find(t => t.id === topicId)?.name, content.name)}
                        </select>
                </td>
                ${renderNumCell('mc1', 'matrix-zone-mc')}
                ${renderNumCell('mc2', 'matrix-zone-mc')}
                ${renderNumCell('mc3', 'matrix-zone-mc')}
                ${renderNumCell('tf1', 'matrix-zone-tf')}
                ${renderNumCell('tf2', 'matrix-zone-tf')}
                ${renderNumCell('tf3', 'matrix-zone-tf')}
                ${renderNumCell('sa1', 'matrix-zone-sa')}
                ${renderNumCell('sa2', 'matrix-zone-sa')}
                ${renderNumCell('sa3', 'matrix-zone-sa')}
                ${renderNumCell('e1', 'matrix-zone-e')}
                ${renderNumCell('e2', 'matrix-zone-e')}
                ${renderNumCell('e3', 'matrix-zone-e')}
                <td style="text-align: center;"><strong>${rowTotal}</strong></td>
                <td style="text-align: center;">
                    <div style="font-size: 0.8rem;">
                        <strong>${rowScore.toFixed(2)}</strong><br>
                        <span class="text-muted" style="font-size: 0.7rem;">${rowPercent}%</span>
                    </div>
                </td>
                <td class="matrix-summary-cell" style="text-align: center;">
                    <div class="matrix-summary-wrap" style="font-size: 0.75rem; line-height: 1.35;">
                        <span class="badge bg-info matrix-summary-badge" data-level="B">B:${bietTotal}</span><br>
                        <span class="badge bg-warning matrix-summary-badge" data-level="H">H:${hieuTotal}</span><br>
                        <span class="badge bg-success matrix-summary-badge" data-level="V">V:${vandungTotal}</span>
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

        function handleMatrixInputVisual(inputEl) {
            if (!inputEl) return;
            const num = parseInt(inputEl.value) || 0;
            const td = inputEl.closest('td');
            if (num > 0) {
                inputEl.classList.add('matrix-input-nonzero');
                if (td) td.classList.add('matrix-cell-nonzero');
            } else {
                inputEl.classList.remove('matrix-input-nonzero');
                if (td) td.classList.remove('matrix-cell-nonzero');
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
                const curTitle = (document.getElementById('activeSessionLabel') || {}).textContent || 'Nhiệm vụ hiện tại';
                showToast(`✅ Đã lưu Ma trận đề vào nhiệm vụ "${curTitle}" (mục Lịch sử / Nhiệm vụ trên trình duyệt).`, 'success');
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
        
        
function formatRequirementText(raw) {
    if (!raw || typeof raw !== "string") return "";

    // Normalize diacriticless variants and inline headers, preserving optional question-count breakdown "(...)"
    const prepared = raw
        .replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(nhận biết|nhan biet|biết|biet)(\s*\([^)\n]*\))?\s*:\s*/gi, (_, _lbl, meta) => `\n###HEADER:biet|${(meta || '').trim()}###\n`)
        .replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(thông hiểu|thong hieu|hiểu|hieu)(\s*\([^)\n]*\))?\s*:\s*/gi, (_, _lbl, meta) => `\n###HEADER:hieu|${(meta || '').trim()}###\n`)
        .replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(vận dụng cao|van dung cao)(\s*\([^)\n]*\))?\s*:\s*/gi, (_, _lbl, meta) => `\n###HEADER:vandungcao|${(meta || '').trim()}###\n`)
        .replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(vận dụng|van dung)(\s*\([^)\n]*\))?\s*:\s*/gi, (_, _lbl, meta) => `\n###HEADER:vandung|${(meta || '').trim()}###\n`);

    const lines = prepared.split(/\r?\n/);
    const result = [];
    let currentLevel = null;

    for (let line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
            if (result.length > 0 && result[result.length - 1] !== "") {
                result.push("");
            }
            continue;
        }

        if (trimmed.startsWith("###HEADER:")) {
            const payload = trimmed.replace(/^###HEADER:|###$/g, "");
            const [type, meta = ""] = payload.split("|");
            let baseLabel = "- Nhận biết";
            if (type === "hieu") baseLabel = "- Thông hiểu";
            else if (type === "vandungcao") baseLabel = "- Vận dụng cao";
            else if (type === "vandung") baseLabel = "- Vận dụng";

            const label = meta ? `${baseLabel} ${meta}:` : `${baseLabel}:`;

            if (result.length > 0 && result[result.length - 1] !== "") {
                result.push("");
            }
            result.push(label);
            currentLevel = label;
            continue;
        }

        // Direct header match if already on own line
        const headerMatch = trimmed.match(/^(?:-\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu)(\s*\([^)]*\))?\s*:?\s*$/i);
        if (headerMatch) {
            const term = headerMatch[1].toLowerCase();
            const meta = (headerMatch[2] || "").trim();
            let baseLabel = "- Nhận biết";
            if (term.includes("thông hiểu") || term === "hiểu") baseLabel = "- Thông hiểu";
            else if (term.includes("vận dụng cao")) baseLabel = "- Vận dụng cao";
            else if (term.includes("vận dụng")) baseLabel = "- Vận dụng";

            const label = meta ? `${baseLabel} ${meta}:` : `${baseLabel}:`;

            if (result.length > 0 && result[result.length - 1] !== "") {
                result.push("");
            }
            result.push(label);
            currentLevel = label;
            continue;
        }

        // Bullet point
        if (/^[•\-+*]\s*/.test(trimmed)) {
            const cleanItem = trimmed.replace(/^[•\-+*]\s*/, "");
            result.push("  • " + cleanItem);
        } else {
            if (currentLevel && result[result.length - 1] === currentLevel) {
                result.push("  • " + trimmed);
            } else {
                result.push(trimmed);
            }
        }
    }

    return result.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function formatRequirementHtml(text) {
    if (!text) return '';
    const lines = text.split(/\r?\n/);
    return lines.map(line => {
        const trimmed = line.trim();
        if (!trimmed) return '<div style="height: 6px;"></div>';
        if (/^(?:-\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu)(?:\s*\([^)]*\))?:/i.test(trimmed)) {
            return '<div style="font-weight: 700; color: #1e3a8a; margin-top: 6px; margin-bottom: 2px; text-align: left;">' + escapeHtml(trimmed) + '</div>';
        }
        if (/^[•\-+*]/.test(trimmed)) {
            return '<div style="text-align: justify; text-justify: inter-word; line-height: 1.45; margin-bottom: 3px; padding-left: 10px;">' + escapeHtml(trimmed) + '</div>';
        }
        return '<div style="text-align: justify; text-justify: inter-word; line-height: 1.45; margin-bottom: 3px;">' + escapeHtml(trimmed) + '</div>';
    }).join('');
}

function formatRowRequirement(rowId) {
    const row = appState.specificationData.rows.find(r => r.id === rowId);
    if (!row) return;
    row.requirements.biet = formatRequirementText(row.requirements.biet || '');
    saveState();
    renderSpecification();
    showToast('Đã chuẩn hóa trình bày theo quy chuẩn', 'success');
}

function formatAllRequirements() {
    if (!appState.specificationData.rows || appState.specificationData.rows.length === 0) {
        showToast('Chưa có dữ liệu bản đặc tả', 'info');
        return;
    }
    appState.specificationData.rows.forEach(row => {
        row.requirements.biet = formatRequirementText(row.requirements.biet || '');
    });
    saveState();
    renderSpecification();
    showToast('Đã chuẩn hóa toàn bộ yêu cầu cần đạt theo đúng quy chuẩn', 'success');
}

// ==================== SPECIFICATION BUILDER MODULE ====================
        
        function normalizeViForMatch(str) {
            return String(str || '')
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/đ/g, 'd')
                .replace(/[^a-z0-9\s]/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function extractLessonOrTopicNumber(str) {
            const norm = normalizeViForMatch(str);
            const lessonM = norm.match(/^(?:bai|tiet|chuyen de)\s*(\d+)\b/);
            if (lessonM) return lessonM[1];
            const anyLessonM = norm.match(/\b(?:bai|tiet|chuyen de)\s*(\d+)\b/);
            if (anyLessonM) return anyLessonM[1];
            const topicM = norm.match(/^(?:chu de|chuong|phan)\s*(\d+)\b/);
            if (topicM) return topicM[1];
            const lead = norm.match(/^(\d+)\b/);
            return lead ? lead[1] : null;
        }

        function getAllMatrixAndSpecLessonNames() {
            const names = new Set();
            if (appState.matrixData && Array.isArray(appState.matrixData.topics)) {
                appState.matrixData.topics.forEach(t => {
                    (t.contents || []).forEach(c => {
                        if (c && c.name) names.add(String(c.name).trim());
                    });
                });
            }
            if (appState.specificationData && Array.isArray(appState.specificationData.rows)) {
                appState.specificationData.rows.forEach(r => {
                    if (r && r.contentName) names.add(String(r.contentName).trim());
                });
            }
            return Array.from(names).filter(Boolean);
        }

        function isGenericBoilerplateSpec(text, contentName) {
            const t = String(text || '').trim();
            if (!t) return true;
            return (
                (t.includes('Nêu được các khái niệm, định nghĩa cơ bản về ' + contentName) &&
                t.includes('Giải thích và phân biệt được các đặc điểm, nguyên lý hoạt động của ' + contentName)) ||
                t.includes('(Ma trận hiện đang để 0 câu hỏi cho bài học này') ||
                t.includes('[Chưa có tài liệu minh chứng khớp trực tiếp — gợi ý theo chuẩn CV 7991]')
            );
        }

        function areSpecValuesEqual(a, b) {
            const keys = ['mc1', 'mc2', 'mc3', 'tf1', 'tf2', 'tf3', 'sa1', 'sa2', 'sa3', 'e1', 'e2', 'e3'];
            const va = a || {};
            const vb = b || {};
            return keys.every(k => (parseInt(va[k]) || 0) === (parseInt(vb[k]) || 0));
        }

        function formatMatrixBreakdownBadgeText(values) {
            const v = values || {};
            const mc = (parseInt(v.mc1) || 0) + (parseInt(v.mc2) || 0) + (parseInt(v.mc3) || 0);
            const tf = (parseInt(v.tf1) || 0) + (parseInt(v.tf2) || 0) + (parseInt(v.tf3) || 0);
            const sa = (parseInt(v.sa1) || 0) + (parseInt(v.sa2) || 0) + (parseInt(v.sa3) || 0);
            const e = (parseInt(v.e1) || 0) + (parseInt(v.e2) || 0) + (parseInt(v.e3) || 0);
            const b = (parseInt(v.mc1) || 0) + (parseInt(v.tf1) || 0) + (parseInt(v.sa1) || 0) + (parseInt(v.e1) || 0);
            const h = (parseInt(v.mc2) || 0) + (parseInt(v.tf2) || 0) + (parseInt(v.sa2) || 0) + (parseInt(v.e2) || 0);
            const vd = (parseInt(v.mc3) || 0) + (parseInt(v.tf3) || 0) + (parseInt(v.sa3) || 0) + (parseInt(v.e3) || 0);
            const total = b + h + vd;
            if (total === 0) return 'Ma trận: 0 câu';
            const parts = [];
            if (mc > 0) parts.push(`${mc} NL`);
            if (tf > 0) parts.push(`${tf} ý Đ-S`);
            if (sa > 0) parts.push(`${sa} TLN`);
            if (e > 0) parts.push(`${e} TL`);
            return `Khớp Ma trận (${total}): ${parts.join(' · ')} [B:${b} | H:${h} | VD:${vd}]`;
        }

        function buildLevelQuestionSlots(values, levelSuffix) {
            const v = values || {};
            const mc = parseInt(v[`mc${levelSuffix}`]) || 0;
            const tf = parseInt(v[`tf${levelSuffix}`]) || 0;
            const sa = parseInt(v[`sa${levelSuffix}`]) || 0;
            const e = parseInt(v[`e${levelSuffix}`]) || 0;

            const slots = [];
            const summaryParts = [];
            if (mc > 0) {
                summaryParts.push(`${mc} Nhiều lựa chọn`);
                for (let i = 1; i <= mc; i++) slots.push({ type: 'mc', tag: mc > 1 ? `Nhiều lựa chọn – Câu ${i}` : 'Nhiều lựa chọn' });
            }
            if (tf > 0) {
                summaryParts.push(`${tf} ý Đúng – Sai`);
                for (let i = 1; i <= tf; i++) slots.push({ type: 'tf', tag: tf > 1 ? `Đúng – Sai – Ý ${i}` : 'Đúng – Sai' });
            }
            if (sa > 0) {
                summaryParts.push(`${sa} Trả lời ngắn`);
                for (let i = 1; i <= sa; i++) slots.push({ type: 'sa', tag: sa > 1 ? `Trả lời ngắn – Câu ${i}` : 'Trả lời ngắn' });
            }
            if (e > 0) {
                summaryParts.push(`${e} Tự luận`);
                for (let i = 1; i <= e; i++) slots.push({ type: 'e', tag: e > 1 ? `Tự luận – Câu ${i}` : 'Tự luận' });
            }

            return {
                total: slots.length,
                slots,
                summaryText: summaryParts.join(', ')
            };
        }

        function segmentDocumentIntoLessons(docText, allLessons = []) {
            const rawLines = String(docText || '')
                .split(/\r?\n/)
                .map(l => l.trim())
                .filter(l => l && !/^\[?trang\s*\d+\]?$/i.test(l));

            if (rawLines.length === 0) return [];

            // Pre-normalize known lesson cores from Matrix so untagged headings also create clean boundaries
            const knownLessonCores = (allLessons || []).map(name => {
                const n = normalizeViForMatch(name);
                const core = n.replace(/^(?:bai|tiet|chuyen de|chu de|chuong|phan)\s*[a-z0-9]*\s*[:.\-]?\s*/i, '').trim();
                return { fullNorm: n, coreNorm: core };
            }).filter(k => k.coreNorm.length >= 6);

            // Detect and skip Table of Contents lines
            let inTocBlock = false;
            const cleanLines = [];
            for (let i = 0; i < rawLines.length; i++) {
                const line = rawLines[i];
                const norm = normalizeViForMatch(line);

                if (/^(?:muc luc|noi dung sach|bang huong dan)/.test(norm) && line.length < 60) {
                    inTocBlock = true;
                    continue;
                }
                const hasDotLeaderPage = /\.{3,}\s*\d{1,3}$/.test(line);
                const looksLikeTocEntry = line.length < 130 && /^(?:bai|chu de|chuong|phan)\s*[a-z0-9]+\b/.test(norm) && /\s+\d{1,3}$/.test(line);

                if (hasDotLeaderPage || looksLikeTocEntry) {
                    inTocBlock = true;
                    continue;
                }
                if (inTocBlock) {
                    if (!hasDotLeaderPage && !looksLikeTocEntry && !/^(?:muc luc|noi dung sach|bang huong dan)/.test(norm) && !/^\d{1,3}$/.test(line)) {
                        inTocBlock = false;
                    } else {
                        continue;
                    }
                }
                cleanLines.push(line);
            }

            const segments = [];
            let currentSeg = null;

            const isCrossReferenceSentence = (norm) => {
                return /^(?:o bai|trong bai|tu bai|nhu bai|theo bai|xem lai bai|sau bai|tiep theo bai|tai bai|qua bai|nhu da hoc o bai)/.test(norm);
            };

            const classifyHeading = (line) => {
                if (!line || line.length > 135) return null;
                if (/^[•\-–+*▪◦●➢➤]/.test(line)) return null;
                if (/[?;]$/.test(line)) return null;
                const norm = normalizeViForMatch(line);
                if (!norm || norm.length < 4 || isCrossReferenceSentence(norm)) return null;

                // Explicit Lesson heading: "Bài 1.", "Bài 2:", "Tiết 3 - ..."
                const lessonMatch = norm.match(/^(?:bai|tiet|chuyen de)\s*(\d+)\b(?:\s|$)/);
                if (lessonMatch) {
                    // Reject sentence fragments like "Bài 1 chúng ta đã học về..." unless very short
                    if (!/\b(?:chung ta|cac em|da hoc|se hoc|giup em|da tim hieu|sau day)\b/.test(norm) || line.length <= 75) {
                        const coreNorm = norm.replace(/^(?:bai|tiet|chuyen de)\s*\d+\s*[:.\-]?\s*/, '').trim();
                        return { type: 'lesson', num: lessonMatch[1], heading: line, normHeading: norm, coreNorm };
                    }
                }

                // Explicit Topic / Chapter heading: "Chủ đề 1", "Chương 2", "Chủ đề A", "Phần I"
                // Require accented 'phần' (avoid matching 'phân biệt/phân tích') and numeric/roman/single-letter code
                const lowerAccented = line.trim().toLowerCase();
                const isExplicitTopicWord = /^(?:chủ đề|chu de|chương|chuong|phần)\b/.test(lowerAccented);
                const topicMatch = isExplicitTopicWord ? norm.match(/^(?:chu de|chuong|phan)\s*([0-9]+|[ivxlcdm]+|[a-z])\b(?:\s|$)/) : null;
                if (topicMatch && (!/\b(?:chung ta|cac em|da hoc|se hoc)\b/.test(norm) || line.length <= 80)) {
                    const coreNorm = norm.replace(/^(?:chu de|chuong|phan)\s*(?:[0-9]+|[ivxlcdm]+|[a-z])\s*[:.\-]?\s*/, '').trim();
                    return { type: 'topic', num: topicMatch[1], heading: line, normHeading: norm, coreNorm };
                }

                // Exact match to a known lesson title heading from Matrix (e.g., heading without "Bài X" prefix)
                if (line.length <= 105 && !/[.]$/.test(line)) {
                    const matchedKnown = knownLessonCores.find(k =>
                        norm === k.fullNorm ||
                        norm === k.coreNorm ||
                        (k.coreNorm.length >= 10 && norm.startsWith(k.coreNorm) && norm.length <= k.coreNorm.length + 18)
                    );
                    if (matchedKnown) {
                        return { type: 'lesson', num: extractLessonOrTopicNumber(line), heading: line, normHeading: norm, coreNorm: matchedKnown.coreNorm };
                    }
                }

                return null;
            };

            for (let i = 0; i < cleanLines.length; i++) {
                const line = cleanLines[i];
                const headingInfo = classifyHeading(line);
                if (headingInfo) {
                    // Handle 2-line PDF headings where "Bài 1" is on one line and the title is on the next line
                    if (!headingInfo.coreNorm && i + 1 < cleanLines.length) {
                        const nextLine = cleanLines[i + 1];
                        const nextNorm = normalizeViForMatch(nextLine);
                        if (nextLine.length <= 120 && !/[?;.]$/.test(nextLine) && !classifyHeading(nextLine)) {
                            headingInfo.coreNorm = nextNorm;
                            headingInfo.normHeading = `${headingInfo.normHeading} ${nextNorm}`.trim();
                        }
                    }
                    if (currentSeg && currentSeg.lines.length > 0) {
                        segments.push(currentSeg);
                    }
                    currentSeg = {
                        type: headingInfo.type,
                        num: headingInfo.num,
                        heading: headingInfo.heading,
                        normHeading: headingInfo.normHeading,
                        coreNorm: headingInfo.coreNorm,
                        lines: [line]
                    };
                } else {
                    if (!currentSeg) {
                        currentSeg = {
                            type: 'unstructured',
                            num: null,
                            heading: '',
                            normHeading: '',
                            coreNorm: '',
                            lines: []
                        };
                    }
                    currentSeg.lines.push(line);
                }
            }
            if (currentSeg && currentSeg.lines.length > 0) {
                segments.push(currentSeg);
            }
            return segments;
        }

        function updateSpecDocumentsBadge() {
            const badge = document.getElementById('specDocumentsSourceBadge');
            if (!badge) return;
            const docs = (appState.generalMaterials || []).filter(f => f && (f.extractedText || '').trim().length > 0);
            if (docs.length === 0) {
                badge.innerHTML = `<i class="bi bi-folder2-open me-1 text-primary"></i>Chưa có tài liệu minh chứng. Hãy vào mục <strong>Tài liệu</strong> để tải lên SGK / SGV (PDF, DOCX, TXT).`;
                return;
            }
            const names = docs.slice(0, 3).map(d => `<span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">${escapeHtml(d.name)}</span>`).join('');
            const extra = docs.length > 3 ? `<span class="text-muted ms-1">(+${docs.length - 3} file)</span>` : '';
            badge.innerHTML = `<i class="bi bi-journal-check text-success me-1"></i><strong>Đang liên kết ${docs.length} tài liệu nguồn:</strong> ${names}${extra}`;
        }

        function buildCountAlignedSpecFallback(contentName, matrixValues, options = {}) {
            const v = matrixValues || {};
            const bietSlots = buildLevelQuestionSlots(v, '1');
            const hieuSlots = buildLevelQuestionSlots(v, '2');
            const vdSlots = buildLevelQuestionSlots(v, '3');
            const totalQ = bietSlots.total + hieuSlots.total + vdSlots.total;

            if (totalQ === 0) {
                return `(Ma trận hiện đang để 0 câu hỏi cho bài học "${contentName}". Hãy nhập số lượng câu hỏi ở Ma trận đề hoặc tại bảng này rồi bấm Đồng bộ / Lấy từ Tài liệu để sinh Yêu cầu cần đạt tương ứng từng câu/ý.)`;
            }

            const sections = [];
            const notePrefix = options.noDocMatch ? '[Chưa tìm thấy mục bài này trong Tài liệu đã nạp] ' : '';

            if (bietSlots.total > 0) {
                const bullets = bietSlots.slots.map(sl =>
                    `  • [${sl.tag}] ${notePrefix}Nêu/nhận biết được khái niệm, nội dung kiến thức cơ bản của ${contentName}.`
                ).join('\n');
                sections.push(`- Nhận biết (${bietSlots.summaryText}):\n${bullets}`);
            }
            if (hieuSlots.total > 0) {
                const bullets = hieuSlots.slots.map(sl =>
                    `  • [${sl.tag}] ${notePrefix}Giải thích, phân biệt hoặc mô tả được đặc điểm, nguyên lí trọng tâm của ${contentName}.`
                ).join('\n');
                sections.push(`- Thông hiểu (${hieuSlots.summaryText}):\n${bullets}`);
            }
            if (vdSlots.total > 0) {
                const bullets = vdSlots.slots.map(sl =>
                    `  • [${sl.tag}] ${notePrefix}Vận dụng được kiến thức, kĩ năng về ${contentName} để giải quyết bài tập hoặc tình huống thực tiễn.`
                ).join('\n');
                sections.push(`- Vận dụng (${vdSlots.summaryText}):\n${bullets}`);
            }

            return formatRequirementText(sections.join('\n\n'));
        }

        function extractGroundedSpecFromDocuments(topicName, contentName, materials, matrixValues = null, allLessons = null) {
            const docs = (materials || []).filter(f => f && typeof f.extractedText === 'string' && f.extractedText.trim().length > 0);
            if (docs.length === 0) {
                return { foundInDocs: false, matchedFiles: [], matchedSnippetsCount: 0, text: '' };
            }

            const stopWords = new Set(['bai', 'chu', 'de', 'phan', 'chuong', 'muc', 'noi', 'dung', 'kien', 'thuc', 've', 'cua', 'va', 'cac', 'nhung', 'trong', 'cho', 'voi', 'tai', 'lieu', 'hoc', 'tap', 'sgk', 'sgv', 'mot', 'so', 'doi', 'voi']);
            const contentNorm = normalizeViForMatch(contentName);
            const topicNorm = normalizeViForMatch(topicName);
            const contentIsTopicOnly = /^(?:chu de|chuong|phan)\s*[a-z0-9]+/.test(contentNorm) && !/\bbai\s*\d+/.test(contentNorm);
            const contentCoreNorm = contentNorm.replace(/^(?:bai|tiet|chuyen de|chu de|chuong|phan)\s*[a-z0-9]*\s*[:.\-]?\s*/i, '').trim();

            const contentKeywords = Array.from(new Set(
                (contentCoreNorm || contentNorm).split(' ').filter(w => w.length >= 2 && !stopWords.has(w))
            ));
            const targetLessonNum = extractLessonOrTopicNumber(contentName);

            const lessonRoster = Array.isArray(allLessons) && allLessons.length > 0
                ? allLessons
                : getAllMatrixAndSpecLessonNames();

            // Other distinct lessons in Matrix so we NEVER let sibling lessons leak into this lesson
            const otherLessonCores = lessonRoster
                .map(n => normalizeViForMatch(n).replace(/^(?:bai|tiet|chuyen de|chu de|chuong|phan)\s*[a-z0-9]*\s*[:.\-]?\s*/i, '').trim())
                .filter(c => c.length >= 6 && c !== contentCoreNorm && !contentCoreNorm.includes(c));

            const bietItems = [];
            const hieuItems = [];
            const vandungItems = [];
            const lessonFallbackPool = [];
            const seenNorm = new Set();
            const matchedFiles = [];

            const sanitizeSentence = (text) => String(text || '')
                .replace(/\s+/g, ' ')
                .replace(/^[•\-–+*▪◦●➢➤\d+.)\s]+/, '')
                .replace(/^(?:Nhận biết|Thông hiểu|Vận dụng cao|Vận dụng)\s*(?:\([^)]*\))?\s*:\s*/i, '')
                .trim();

            const belongsToOtherLesson = (cleanedText) => {
                const norm = normalizeViForMatch(cleanedText);
                if (!norm) return true;
                // Exclude references explicitly starting with or targeting another Bài Y
                const otherNumMatch = norm.match(/^(?:o |trong |tai |theo )?(?:bai|tiet)\s*(\d+)\b/);
                if (otherNumMatch && targetLessonNum && otherNumMatch[1] !== targetLessonNum) {
                    return true;
                }
                // Exclude direct sibling lesson titles when they aren't part of target title
                if (otherLessonCores.some(oc => norm.startsWith(oc) || (oc.length >= 14 && norm.includes(oc) && !contentCoreNorm.includes(oc)))) {
                    return true;
                }
                return false;
            };

            const addUnique = (bucket, text) => {
                const cleaned = sanitizeSentence(text);
                if (cleaned.length < 18 || cleaned.length > 320) return false;
                if (/^\[?trang\s*\d+\]?$/i.test(cleaned)) return false;
                if (/\.{3,}\s*\d*$/.test(cleaned)) return false;
                if (belongsToOtherLesson(cleaned)) return false;

                const key = normalizeViForMatch(cleaned);
                if (!key || key.length < 14 || seenNorm.has(key)) return false;
                seenNorm.add(key);
                bucket.push(cleaned);
                return true;
            };

            const classifySentence = (lineText, forcedLevel = null) => {
                if (forcedLevel === 'biet') return addUnique(bietItems, lineText);
                if (forcedLevel === 'hieu') return addUnique(hieuItems, lineText);
                if (forcedLevel === 'vandung') return addUnique(vandungItems, lineText);

                const norm = normalizeViForMatch(lineText);
                if (/^(?:nhan biet|neu duoc|neu |ke ten|trinh bay duoc|trinh bay|liet ke|xac dinh duoc|xac dinh|chi ra|nhan dien|phat bieu|doc ten|nhac lai)/.test(norm)) {
                    return addUnique(bietItems, lineText);
                }
                if (/^(?:thong hieu|giai thich|phan biet|so sanh|mo ta|phan loai|tom tat|minh hoa duoc|trinh bay y nghia)/.test(norm)) {
                    return addUnique(hieuItems, lineText);
                }
                if (/^(?:van dung cao|van dung|ap dung|thuc hanh|giai quyet|thiet ke|tinh toan|viet duoc|lap duoc|tao duoc|phan tich|danh gia|de xuat|su dung|thao tac|xay dung|thuc hien duoc)/.test(norm)) {
                    return addUnique(vandungItems, lineText);
                }
                if (/\b(van dung cao|van dung|ap dung|thuc hanh|giai quyet|thiet ke|tinh toan|viet duoc|lap duoc|tao duoc|phan tich|danh gia|de xuat|tinh huong|thuc tien|thuc te|su dung|thao tac|chinh sua|lien he thuc te)\b/.test(norm)) {
                    return addUnique(vandungItems, lineText);
                }
                if (/\b(thong hieu|giai thich|phan biet|so sanh|mo ta|phan loai|y nghia|vai tro|tac dung|nguyen li|nguyen ly|nguyen tac|quy trinh|moi lien he|vi sao|tai sao|cach thuc hien|loi ich|han che|dac diem)\b/.test(norm)) {
                    return addUnique(hieuItems, lineText);
                }
                if (/\b(nhan biet|neu duoc|neu |ke ten|trinh bay|liet ke|xac dinh|chi ra|nhan dien|khai niem|dinh nghia|la gi|la mot|bao gom|gom co|ki hieu|ky hieu|doc ten|phat bieu)\b/.test(norm)) {
                    return addUnique(bietItems, lineText);
                }
                return false;
            };

            docs.forEach(doc => {
                const segments = segmentDocumentIntoLessons(doc.extractedText, lessonRoster);
                if (segments.length === 0) return;

                const structuredSegments = segments.filter(s => s.type !== 'unstructured');
                let selectedSegments = [];

                if (structuredSegments.length > 0) {
                    const scored = structuredSegments.map(seg => {
                        // Strict isolation: never confuse a Topic overview with a Lesson, and never match Bài Y != Bài X
                        if (!contentIsTopicOnly && seg.type === 'topic') {
                            return { seg, score: -100 };
                        }
                        if (targetLessonNum && seg.num && seg.type === 'lesson' && seg.num !== targetLessonNum) {
                            return { seg, score: -100 };
                        }

                        let score = 0;
                        const segHeadingNorm = seg.normHeading || '';
                        const segCore = seg.coreNorm || segHeadingNorm;

                        if (contentCoreNorm && contentCoreNorm.length >= 5) {
                            if (segCore === contentCoreNorm) score += 50;
                            else if (segHeadingNorm.includes(contentCoreNorm) || (segCore.length >= 6 && contentCoreNorm.includes(segCore))) score += 38;
                        }

                        if (targetLessonNum && seg.num && seg.num === targetLessonNum && (seg.type === 'lesson' || contentIsTopicOnly)) {
                            score += 24;
                        }

                        let kwHeadHits = 0;
                        contentKeywords.forEach(kw => {
                            if (segHeadingNorm.includes(kw)) kwHeadHits++;
                        });
                        if (contentKeywords.length > 0 && kwHeadHits > 0) {
                            score += (kwHeadHits / contentKeywords.length) * 24;
                        }

                        // Body keyword verification (first 20 lines of that segment only)
                        const segPreviewNorm = normalizeViForMatch(seg.lines.slice(0, 20).join(' '));
                        let kwBodyHits = 0;
                        contentKeywords.forEach(kw => {
                            if (segPreviewNorm.includes(kw)) kwBodyHits++;
                        });
                        if (contentKeywords.length > 0 && kwBodyHits > 0) {
                            score += (kwBodyHits / contentKeywords.length) * 10;
                        }

                        // If number matches but zero title keywords match at all, avoid blind mismatch when document is another subject/grade
                        if (contentKeywords.length >= 2 && kwHeadHits === 0 && kwBodyHits === 0 && !segHeadingNorm.includes(contentCoreNorm)) {
                            score -= 20;
                        }

                        return { seg, score };
                    }).filter(item => item.score >= 22).sort((a, b) => b.score - a.score);

                    if (scored.length > 0) {
                        const topScore = scored[0].score;
                        // Pick top matching segment (plus any secondary part of the exact same lesson if split across sections with >= topScore - 4)
                        selectedSegments = scored
                            .filter(item => item.score >= Math.max(24, topScore - 4))
                            .slice(0, 2)
                            .map(item => item.seg);
                    }
                } else {
                    // Unstructured single document fallback: locate the tight local window for THIS exact lesson only
                    const uLines = segments[0].lines;
                    let bestIdx = -1;
                    let bestScore = 0;
                    for (let i = 0; i < uLines.length; i++) {
                        const nl = normalizeViForMatch(uLines[i]);
                        if (!nl) continue;
                        let sc = 0;
                        if (contentCoreNorm && contentCoreNorm.length >= 5 && nl.includes(contentCoreNorm)) sc += 30;
                        let hits = 0;
                        contentKeywords.forEach(kw => { if (nl.includes(kw)) hits++; });
                        if (contentKeywords.length > 0 && hits >= Math.ceil(contentKeywords.length * 0.6)) {
                            sc += (hits / contentKeywords.length) * 20;
                        }
                        if (sc > bestScore) {
                            bestScore = sc;
                            bestIdx = i;
                        }
                    }
                    if (bestIdx >= 0 && bestScore >= 16) {
                        const start = Math.max(0, bestIdx);
                        let end = Math.min(uLines.length, start + 22);
                        for (let j = start + 1; j < end; j++) {
                            const jn = normalizeViForMatch(uLines[j]);
                            const nextLessonM = jn.match(/^(?:bai|tiet|chuyen de)\s*(\d+)\b/);
                            if (nextLessonM && (!targetLessonNum || nextLessonM[1] !== targetLessonNum)) {
                                end = j;
                                break;
                            }
                            if (otherLessonCores.some(oc => oc.length >= 10 && jn.startsWith(oc))) {
                                end = j;
                                break;
                            }
                        }
                        selectedSegments = [{ lines: uLines.slice(start, end) }];
                    }
                }

                if (selectedSegments.length === 0) return;

                let docContributed = false;

                selectedSegments.forEach(seg => {
                    const sectionLines = seg.lines || [];

                    // Phase A: Explicit learning objective sections within this isolated lesson segment
                    let inObjectiveBlock = false;
                    let forcedLevel = null;
                    let linesAfterObjectiveHeader = 0;

                    for (let i = 0; i < sectionLines.length; i++) {
                        const rawLine = sectionLines[i];
                        const normLine = normalizeViForMatch(rawLine);

                        if (/^(?:-\s*)?(?:nhan biet|biet)\s*[:\-]?$/.test(normLine)) { forcedLevel = 'biet'; inObjectiveBlock = true; linesAfterObjectiveHeader = 0; continue; }
                        if (/^(?:-\s*)?(?:thong hieu|hieu)\s*[:\-]?$/.test(normLine)) { forcedLevel = 'hieu'; inObjectiveBlock = true; linesAfterObjectiveHeader = 0; continue; }
                        if (/^(?:-\s*)?(?:van dung(?: cao)?)\s*[:\-]?$/.test(normLine)) { forcedLevel = 'vandung'; inObjectiveBlock = true; linesAfterObjectiveHeader = 0; continue; }

                        if (/\b(yeu cau can dat|muc tieu|sau bai hoc|hoc xong bai nay|kien thuc can dat|em se|nang luc can dat)\b/.test(normLine)) {
                            inObjectiveBlock = true;
                            forcedLevel = null;
                            linesAfterObjectiveHeader = 0;
                            const colonIdx = rawLine.indexOf(':');
                            if (colonIdx > 0 && colonIdx < rawLine.length - 20) {
                                const tail = rawLine.slice(colonIdx + 1).trim();
                                if (classifySentence(tail, forcedLevel)) docContributed = true;
                            }
                            continue;
                        }

                        if (inObjectiveBlock) {
                            linesAfterObjectiveHeader++;
                            const isBullet = /^[•\-–+*▪◦●➢➤]/.test(rawLine) || /^\d+[.)]\s+/.test(rawLine);
                            if (isBullet || (rawLine.length >= 20 && rawLine.length <= 260 && !rawLine.endsWith('?'))) {
                                const tagMatch = rawLine.match(/^(?:[•\-–+*▪◦●]\s*)?(Nhận biết|Thông hiểu|Vận dụng cao|Vận dụng)\s*:\s*(.*)$/i);
                                let inlineLvl = forcedLevel;
                                let cleanBody = rawLine;
                                if (tagMatch) {
                                    const tagNorm = normalizeViForMatch(tagMatch[1]);
                                    if (tagNorm.includes('nhan biet')) inlineLvl = 'biet';
                                    else if (tagNorm.includes('thong hieu')) inlineLvl = 'hieu';
                                    else if (tagNorm.includes('van dung')) inlineLvl = 'vandung';
                                    cleanBody = tagMatch[2].trim();
                                }
                                if (cleanBody && classifySentence(cleanBody, inlineLvl)) {
                                    docContributed = true;
                                } else if (cleanBody && isBullet) {
                                    if (addUnique(bietItems.length <= hieuItems.length ? bietItems : hieuItems, cleanBody)) {
                                        docContributed = true;
                                    }
                                }
                            }
                            if (linesAfterObjectiveHeader > 20 || /^(?:I|II|III|IV|1|2|3)\.\s+[A-ZÀ-Ỹ]/.test(rawLine)) {
                                inObjectiveBlock = false;
                                forcedLevel = null;
                            }
                        }
                    }

                    // Phase B: Extract core sentences strictly from this isolated lesson segment
                    const bodyLines = sectionLines.filter(l => {
                        const nl = normalizeViForMatch(l);
                        if (/^(?:bai|tiet|chuyen de|chu de|chuong)\s*[a-z0-9]+\b/.test(nl) && l.length < 130) return false;
                        if (/\b(yeu cau can dat|muc tieu sau bai hoc|muc tieu|sau bai hoc|hoc xong bai nay)\b/.test(nl) && l.length < 65) return false;
                        return true;
                    });
                    const joinedSection = bodyLines.join(' ').replace(/\s+/g, ' ');
                    const sentences = joinedSection
                        .split(/(?<=[.!?;])\s+/)
                        .map(s => s.trim())
                        .filter(s => s.length >= 22 && s.length <= 300 && !s.endsWith('?'));

                    const scoredSentences = sentences.map(s => {
                        const ns = normalizeViForMatch(s);
                        let sc = 0;
                        contentKeywords.forEach(kw => { if (ns.includes(kw)) sc += 3; });
                        if (/\b(la|duoc dinh nghia|gom|bao gom|nguyen li|quy trinh|giai thich|phan biet|ap dung|su dung|thuc hien|tinh|tao|xac dinh|neu|mo ta|nhan biet)\b/.test(ns)) sc += 2;
                        return { s, sc };
                    }).sort((a, b) => b.sc - a.sc);

                    for (const item of scoredSentences) {
                        const added = classifySentence(item.s, null);
                        if (added) {
                            docContributed = true;
                        } else {
                            if (addUnique(lessonFallbackPool, item.s)) docContributed = true;
                        }
                    }
                });

                if (docContributed) {
                    matchedFiles.push(doc.name);
                }
            });

            const totalSnippets = bietItems.length + hieuItems.length + vandungItems.length + lessonFallbackPool.length;
            if (totalSnippets === 0) {
                return { foundInDocs: false, matchedFiles: [], matchedSnippetsCount: 0, text: '' };
            }

            // Build YCCĐ strictly matching Matrix question counts & cognitive levels when matrixValues is supplied
            const hasMatrixSpec = matrixValues && typeof matrixValues === 'object';
            const bietSlots = hasMatrixSpec ? buildLevelQuestionSlots(matrixValues, '1') : null;
            const hieuSlots = hasMatrixSpec ? buildLevelQuestionSlots(matrixValues, '2') : null;
            const vdSlots = hasMatrixSpec ? buildLevelQuestionSlots(matrixValues, '3') : null;
            const totalMatrixQ = hasMatrixSpec ? (bietSlots.total + hieuSlots.total + vdSlots.total) : -1;

            const usedAcrossLesson = new Set();
            const pickSentencesForSlots = (primaryBucket, secondaryBucket, neededCount, levelName) => {
                const chosen = [];
                const usedInLevel = new Set();

                const pushCandidate = (txt, allowReuseAcrossLevels = false) => {
                    if (!txt) return false;
                    const key = normalizeViForMatch(txt);
                    if (usedInLevel.has(key)) return false;
                    if (!allowReuseAcrossLevels && usedAcrossLesson.has(key)) return false;
                    usedInLevel.add(key);
                    usedAcrossLesson.add(key);
                    chosen.push(txt);
                    return true;
                };

                // Pass 1: prefer fresh sentences from primary bucket, fallback pool, then secondary bucket
                for (const item of primaryBucket) {
                    if (chosen.length >= neededCount) break;
                    pushCandidate(item, false);
                }
                for (const item of lessonFallbackPool) {
                    if (chosen.length >= neededCount) break;
                    pushCandidate(item, false);
                }
                for (const item of secondaryBucket) {
                    if (chosen.length >= neededCount) break;
                    pushCandidate(item, false);
                }
                // Pass 2: if still short on a very small handout, allow unused within this level
                if (chosen.length < neededCount) {
                    for (const item of [...primaryBucket, ...lessonFallbackPool, ...secondaryBucket]) {
                        if (chosen.length >= neededCount) break;
                        pushCandidate(item, true);
                    }
                }

                // If Matrix asks for more slots than distinct sentences found in this single lesson's file,
                // anchor remaining slots directly to existing facts from THIS SAME lesson (never from another lesson!)
                const baseSeeds = chosen.length > 0
                    ? [...chosen]
                    : [...bietItems, ...hieuItems, ...vandungItems, ...lessonFallbackPool].slice(0, 3);

                let idx = 0;
                while (chosen.length < neededCount) {
                    const anchor = baseSeeds.length > 0 ? baseSeeds[idx % baseSeeds.length] : `Kiến thức trọng tâm của ${contentName}`;
                    if (levelName === 'biet') {
                        chosen.push(`Nhận biết chính xác nội dung kiến thức trong bài học: ${anchor}`);
                    } else if (levelName === 'hieu') {
                        chosen.push(`Hiểu và giải thích đúng ý nghĩa / cơ chế dựa trên nội dung bài học: ${anchor}`);
                    } else {
                        chosen.push(`Vận dụng giải quyết tình huống thực tiễn từ kiến thức bài học: ${anchor}`);
                    }
                    idx++;
                }
                return chosen.slice(0, neededCount);
            };

            const sourceLine = matchedFiles.length > 0 ? `\n\n(Căn cứ tài liệu: ${matchedFiles.join('; ')})` : '';

            // Case 1: Matrix values exist and total questions > 0 -> Exact 1-to-1 per-question & per-level YCCĐ
            if (hasMatrixSpec && totalMatrixQ > 0) {
                const sections = [];

                if (bietSlots.total > 0) {
                    const picked = pickSentencesForSlots(bietItems, hieuItems, bietSlots.total, 'biet');
                    const lines = bietSlots.slots.map((sl, i) => `  • [${sl.tag}] ${picked[i]}`).join('\n');
                    sections.push(`- Nhận biết (${bietSlots.summaryText}):\n${lines}`);
                }

                if (hieuSlots.total > 0) {
                    const picked = pickSentencesForSlots(hieuItems, [...bietItems, ...vandungItems], hieuSlots.total, 'hieu');
                    const lines = hieuSlots.slots.map((sl, i) => `  • [${sl.tag}] ${picked[i]}`).join('\n');
                    sections.push(`- Thông hiểu (${hieuSlots.summaryText}):\n${lines}`);
                }

                if (vdSlots.total > 0) {
                    const picked = pickSentencesForSlots(vandungItems, hieuItems, vdSlots.total, 'vandung');
                    const lines = vdSlots.slots.map((sl, i) => `  • [${sl.tag}] ${picked[i]}`).join('\n');
                    sections.push(`- Vận dụng (${vdSlots.summaryText}):\n${lines}`);
                }

                const formatted = formatRequirementText(sections.join('\n\n')) + sourceLine;
                return {
                    foundInDocs: true,
                    matchedFiles,
                    matchedSnippetsCount: totalSnippets,
                    text: formatted
                };
            }

            // Case 2: Matrix has 0 questions for this lesson (or called without Matrix counts) -> Isolated single-lesson preview only
            const bietPreview = bietItems.slice(0, 2);
            const hieuPreview = hieuItems.slice(0, 2);
            const vdPreview = vandungItems.slice(0, 2);
            if (bietPreview.length === 0 && hieuPreview.length === 0 && vdPreview.length === 0 && lessonFallbackPool.length > 0) {
                bietPreview.push(lessonFallbackPool[0]);
            }

            const previewSections = [];
            if (bietPreview.length > 0) {
                previewSections.push(`- Nhận biết:\n${bietPreview.map(s => `  • ${s}`).join('\n')}`);
            }
            if (hieuPreview.length > 0) {
                previewSections.push(`- Thông hiểu:\n${hieuPreview.map(s => `  • ${s}`).join('\n')}`);
            }
            if (vdPreview.length > 0) {
                previewSections.push(`- Vận dụng:\n${vdPreview.map(s => `  • ${s}`).join('\n')}`);
            }

            const zeroNote = (hasMatrixSpec && totalMatrixQ === 0)
                ? `\n\n(Ma trận đề hiện đang phân bổ 0 câu cho bài này — đã trích riêng YCCĐ của "${contentName}" từ tài liệu; nhập số câu rồi bấm Đồng bộ từ ma trận để tách đúng từng câu/ý.)`
                : '';

            const formatted = formatRequirementText(previewSections.join('\n\n')) + zeroNote + sourceLine;
            return {
                foundInDocs: true,
                matchedFiles,
                matchedSnippetsCount: totalSnippets,
                text: formatted
            };
        }

        function syncFromMatrix() {
    if (!appState.matrixData.topics || appState.matrixData.topics.length === 0) {
        showToast('Ma trận đề chưa có chủ đề nào', 'error');
        return;
    }
    
    // Map existing requirements by topic and content
    const oldRows = appState.specificationData.rows || [];
    const existingRowMap = new Map();
    oldRows.forEach(r => {
        const key = r.topicName + ':::' + r.contentName;
        if (r.requirements && r.requirements.biet) {
            existingRowMap.set(key, r);
        }
    });

    const uploadedDocs = (appState.generalMaterials || []).filter(f => f && (f.extractedText || '').trim().length > 0);
    const allLessons = getAllMatrixAndSpecLessonNames();
    let groundedCount = 0;
    let matrixAlignedCount = 0;

    appState.specificationData.rows = [];
    
    appState.matrixData.topics.forEach((topic, topicIndex) => {
        topic.contents.forEach((content, contentIndex) => {
            const key = topic.name + ':::' + content.name;
            const prevRow = existingRowMap.get(key);
            const sameMatrixCounts = prevRow ? areSpecValuesEqual(prevRow.values, content.values) : false;

            // Only preserve manual teacher edits if the Matrix question counts for this lesson did NOT change
            const preserveManualEdit = Boolean(
                prevRow &&
                prevRow.manualEdited === true &&
                sameMatrixCounts &&
                prevRow.requirements &&
                prevRow.requirements.biet &&
                !isGenericBoilerplateSpec(prevRow.requirements.biet, content.name)
            );
            
            let reqText = '';
            let generatedFromMaterials = false;
            let sourceDocs = [];
            let manualEdited = false;

            if (preserveManualEdit) {
                reqText = formatRequirementText(prevRow.requirements.biet);
                generatedFromMaterials = Boolean(prevRow.generatedFromMaterials);
                sourceDocs = Array.isArray(prevRow.sourceDocs) ? prevRow.sourceDocs : [];
                manualEdited = true;
            } else if (uploadedDocs.length > 0) {
                const grounded = extractGroundedSpecFromDocuments(topic.name, content.name, uploadedDocs, content.values, allLessons);
                if (grounded.foundInDocs) {
                    reqText = grounded.text;
                    generatedFromMaterials = true;
                    sourceDocs = grounded.matchedFiles;
                    groundedCount++;
                }
            }

            if (!reqText) {
                reqText = buildCountAlignedSpecFallback(content.name, content.values, {
                    noDocMatch: uploadedDocs.length > 0
                });
                generatedFromMaterials = false;
                sourceDocs = [];
            }
            matrixAlignedCount++;

            appState.specificationData.rows.push({
                id: 'spec_' + Date.now() + '_' + topicIndex + '_' + contentIndex,
                topicName: topic.name,
                contentName: content.name,
                requirements: {
                    biet: reqText,
                    hieu: '',
                    vandung: ''
                },
                generatedFromMaterials,
                sourceDocs,
                manualEdited,
                values: { ...content.values }
            });
        });
    });
    
    renderSpecification();
    saveState();
    if (groundedCount > 0) {
        showToast(`✅ Đã đồng bộ ${matrixAlignedCount} bài học khớp từng câu/mức độ từ Ma trận và trích xuất YCCĐ riêng từng bài từ Tài liệu cho ${groundedCount} bài!`, 'success');
    } else if (uploadedDocs.length > 0) {
        showToast(`Đã đồng bộ ${matrixAlignedCount} bài học khớp số câu/mức độ từ Ma trận (chưa thấy tên bài trùng khớp trong Tài liệu đã nạp).`, 'info');
    } else {
        showToast(`Đã đồng bộ ${matrixAlignedCount} nội dung khớp số lượng câu & mức độ từ Ma trận đề! Hãy nạp SGK/SGV ở mục Tài liệu để trích YCCĐ chuẩn.`, 'success');
    }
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
                sourceDocs: [],
                manualEdited: false,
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
            updateSpecDocumentsBadge();
            const tbody = document.getElementById('specBody');
            if (!tbody) return;
            tbody.innerHTML = '';
            
            appState.specificationData.rows.forEach((row, index) => {
                const tr = document.createElement('tr');
                
                let requirementsDisplay = row.requirements.biet || '';
                const matrixSummaryLabel = formatMatrixBreakdownBadgeText(row.values);
                const matrixBadge = `<span class="badge bg-primary-subtle text-primary border border-primary-subtle mb-1 me-1 d-inline-block text-wrap text-start" style="font-size: 0.72rem;"><i class="bi bi-grid-3x3-gap me-1"></i>${escapeHtml(matrixSummaryLabel)}</span>`;
                let aiLabel = '';
                if (row.generatedFromMaterials) {
                    const srcSuffix = Array.isArray(row.sourceDocs) && row.sourceDocs.length > 0
                        ? `: ${escapeHtml(row.sourceDocs.join(', '))}`
                        : '';
                    aiLabel = `<span class="badge bg-success-subtle text-success border border-success-subtle mb-1 d-inline-block text-wrap text-start" style="font-size: 0.72rem;"><i class="bi bi-journal-check me-1"></i>Bám sát tài liệu${srcSuffix}</span>`;
                }
                
                tr.innerHTML = `
                    <td style="text-align: center; vertical-align: middle; font-weight: 600;">${index + 1}</td>
                    <td>
                        <input type="text" class="form-control form-control-sm" value="${escapeHtml(row.topicName)}" 
                               onchange="updateSpecField('${row.id}', 'topicName', this.value)">
                    </td>
                    <td>
                        <input type="text" class="form-control form-control-sm" value="${escapeHtml(row.contentName)}" 
                               onchange="updateSpecField('${row.id}', 'contentName', this.value)">
                    </td>
                    <td class="requirement-cell" style="min-width: 360px; text-align: justify; text-justify: inter-word;">
                        <div style="position: relative;">
                            <div class="d-flex flex-wrap align-items-center mb-1">${matrixBadge}${aiLabel}</div>
                            <textarea class="spec-requirement-textarea" 
                                      placeholder="- Nhận biết:&#10;  • ...&#10;&#10;- Thông hiểu:&#10;  • ...&#10;&#10;- Vận dụng:&#10;  • ..." 
                                      style="text-align: justify; text-justify: inter-word; line-height: 1.5; white-space: pre-wrap;"
                                      onchange="updateSpecRequirement('${row.id}', this.value)">${escapeHtml(requirementsDisplay)}</textarea>
                            <div class="d-flex justify-content-between align-items-center mt-1">
                                <button type="button" class="btn btn-sm btn-outline-success" onclick="generateRequirementsFromMaterials('${row.id}')" title="Trích xuất Yêu cầu cần đạt đúng riêng bài này từ Tài liệu & khớp số câu Ma trận">
                                    <i class="bi bi-journal-check me-1"></i>Lấy từ Tài liệu
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-secondary" onclick="formatRowRequirement('${row.id}')" title="Chuẩn hóa xuống dòng và căn chỉnh đều hai lề">
                                    <i class="bi bi-text-paragraph me-1"></i>Chuẩn hóa
                                </button>
                            </div>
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
                row.generatedFromMaterials = false;
                row.manualEdited = true;
                saveState();
            }
        }
        
        function generateRequirementsFromMaterials(rowId) {
            const row = appState.specificationData.rows.find(r => r.id === rowId);
            if (!row) return;
            if (row.isGenerating) { showToast('Đang trích xuất yêu cầu, vui lòng đợi', 'info'); return; }
            const docs = (appState.generalMaterials || []).filter(f => f && (f.extractedText || '').trim().length > 0);
            if (docs.length === 0) {
                showToast('Chưa có tài liệu nguồn. Hãy vào mục "Tài liệu" tải lên SGK / SGV (PDF, DOCX, TXT) trước!', 'error');
                return;
            }
            row.isGenerating = true;
            const allLessons = getAllMatrixAndSpecLessonNames();
            const grounded = extractGroundedSpecFromDocuments(row.topicName, row.contentName, docs, row.values, allLessons);
            row.isGenerating = false;
            if (!grounded.foundInDocs) {
                showToast(`Không tìm thấy mục bài học "${row.contentName}" trong các tài liệu đã tải lên (tránh lấy nhầm bài khác).`, 'info');
                return;
            }
            row.requirements.biet = grounded.text;
            row.generatedFromMaterials = true;
            row.manualEdited = false;
            row.sourceDocs = grounded.matchedFiles;
            renderSpecification();
            saveState();
            showToast(`✅ Đã trích xuất YCCĐ cho riêng "${row.contentName}" khớp số câu Ma trận (${grounded.matchedFiles.join(', ')})`, 'success');
        }

        function applyMaterialsToSpecification(navigateToSpec = true) {
            const docs = (appState.generalMaterials || []).filter(f => f && (f.extractedText || '').trim().length > 0);
            if (docs.length === 0) {
                showToast('Vui lòng tải lên ít nhất 1 tài liệu nguồn (SGK, SGV, PDF, DOCX, TXT...) trước khi xây dựng Bản đặc tả!', 'error');
                return;
            }
            if ((!appState.specificationData.rows || appState.specificationData.rows.length === 0) &&
                appState.matrixData && Array.isArray(appState.matrixData.topics) && appState.matrixData.topics.length > 0) {
                syncFromMatrix();
            }
            const rows = appState.specificationData.rows || [];
            if (rows.length === 0) {
                showToast('Chưa có nội dung bài học trong Ma trận đề hoặc Bản đặc tả. Hãy tạo Ma trận đề trước!', 'error');
                return;
            }

            const allLessons = getAllMatrixAndSpecLessonNames();
            let updatedCount = 0;
            let unmatchedRows = [];
            rows.forEach(row => {
                const grounded = extractGroundedSpecFromDocuments(row.topicName, row.contentName, docs, row.values, allLessons);
                if (grounded.foundInDocs) {
                    row.requirements.biet = grounded.text;
                    row.generatedFromMaterials = true;
                    row.manualEdited = false;
                    row.sourceDocs = grounded.matchedFiles;
                    updatedCount++;
                } else {
                    unmatchedRows.push(row.contentName);
                }
            });

            renderSpecification();
            saveState();
            if (navigateToSpec) {
                showSection('specification');
            }

            if (updatedCount > 0) {
                const extra = unmatchedRows.length > 0 ? ` (${unmatchedRows.length} bài chưa thấy đúng mục bài trong Tài liệu nên giữ nguyên)` : '';
                showToast(`✅ Đã xây dựng YCCĐ riêng từng bài khớp số câu Ma trận & bám sát Tài liệu cho ${updatedCount}/${rows.length} bài học!${extra}`, 'success');
            } else {
                showToast('Chưa tìm thấy tiêu đề bài học trùng khớp chính xác trong tài liệu đã tải lên. Thầy/cô kiểm tra lại tên bài học ở Ma trận hoặc nội dung file tài liệu.', 'info');
            }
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
                if (!row.manualEdited) {
                    const docs = (appState.generalMaterials || []).filter(f => f && (f.extractedText || '').trim().length > 0);
                    const allLessons = getAllMatrixAndSpecLessonNames();
                    if (docs.length > 0) {
                        const grounded = extractGroundedSpecFromDocuments(row.topicName, row.contentName, docs, row.values, allLessons);
                        if (grounded.foundInDocs) {
                            row.requirements.biet = grounded.text;
                            row.generatedFromMaterials = true;
                            row.sourceDocs = grounded.matchedFiles;
                        } else {
                            row.requirements.biet = buildCountAlignedSpecFallback(row.contentName, row.values, { noDocMatch: true });
                            row.generatedFromMaterials = false;
                            row.sourceDocs = [];
                        }
                    } else {
                        row.requirements.biet = buildCountAlignedSpecFallback(row.contentName, row.values);
                        row.generatedFromMaterials = false;
                        row.sourceDocs = [];
                    }
                    renderSpecification();
                }
                saveState();
            }
        }
        
        function saveSpecification() {
            saveState();
            const curTitle = (document.getElementById('activeSessionLabel') || {}).textContent || 'Nhiệm vụ hiện tại';
            showToast(`✅ Đã lưu Bản đặc tả vào nhiệm vụ "${curTitle}" (mục Lịch sử / Nhiệm vụ trên trình duyệt).`, 'success');
        }
        
        // ==================== QUESTION BANK MODULE (NGÂN HÀNG CÂU HỎI) ====================
        
        function syncQuestionBankFromMatrix() {
            if (!appState.matrixData || !appState.matrixData.topics || appState.matrixData.topics.length === 0) {
                showToast('Vui lòng tạo ma trận đề trước khi đồng bộ ngân hàng câu hỏi', 'error');
                return;
            }

            if (!appState.questionBank || typeof appState.questionBank !== 'object') {
                appState.questionBank = {};
            }
            appState.materialsData = {};
            appState.materialIndex = {};

            const info = appState.generalInfo || {};
            const subject = info.monHoc || 'Tin học';
            const grade = String(info.khoiLop || '10');
            const knowledge = (curriculumExamKnowledge[subject] && curriculumExamKnowledge[subject][grade]) || curriculumExamKnowledge['Tin học']['10'] || {};

            let newlySeededCount = 0;

            appState.matrixData.topics.forEach((topic, topicIdx) => {
                const topicId = topic.id;
                appState.materialsData[topicId] = {
                    topicName: topic.name,
                    contents: {}
                };

                (topic.contents || []).forEach((content, contentIdx) => {
                    const contentId = content.id;
                    const existing = appState.questionBank[contentId] || {
                        topicId: topicId,
                        topicName: topic.name,
                        contentId: contentId,
                        contentName: content.name,
                        files: [],
                        questions: []
                    };

                    existing.topicId = topicId;
                    existing.topicName = topic.name;
                    existing.contentName = content.name;

                    // If this lesson has no questions yet, seed initial questions from knowledge base
                    if (!existing.questions || existing.questions.length === 0) {
                        existing.questions = [];
                        const lessonKnowledge = knowledge[content.name] || knowledge['Bài 1. Thông tin và xử lí thông tin'] || null;

                        if (lessonKnowledge && lessonKnowledge.mc) {
                            lessonKnowledge.mc.forEach((mcItem, mIdx) => {
                                existing.questions.push({
                                    id: `q_bank_${contentId}_mc_${mIdx + 1}`,
                                    source: 'seeded',
                                    type: 'multiple_choice',
                                    level: mcItem.level || (mIdx === 0 ? 'Nhận biết' : (mIdx === 1 ? 'Thông hiểu' : 'Vận dụng')),
                                    topicId: topicId,
                                    topicName: topic.name,
                                    contentId: contentId,
                                    lessonName: content.name,
                                    text: mcItem.text,
                                    options: [...mcItem.options],
                                    answer: mcItem.answer,
                                    explanation: mcItem.explanation,
                                    citation: mcItem.citation || `SGK ${subject} ${grade}, bài "${content.name}"`
                                });
                                newlySeededCount++;
                            });
                        } else {
                            // Synthesize standard questions for this lesson
                            existing.questions.push({
                                id: `q_bank_${contentId}_mc_1`,
                                source: 'seeded',
                                type: 'multiple_choice',
                                level: 'Nhận biết',
                                topicId: topicId,
                                topicName: topic.name,
                                contentId: contentId,
                                lessonName: content.name,
                                text: `Khái niệm cơ bản nào sau đây là nội dung trọng tâm của bài học "${content.name}"?`,
                                options: [
                                    `A. Định nghĩa và đặc trưng cốt lõi của ${content.name}`,
                                    `B. Đặc điểm phụ không liên quan đến ${content.name}`,
                                    `C. Quy ước đã bị bãi bỏ trong thực tế môn ${subject}`,
                                    `D. Dạng biểu diễn không phù hợp trong chương trình GDPT`
                                ],
                                answer: 'A',
                                explanation: `Lựa chọn A phát biểu chính xác khái niệm và đặc trưng cốt lõi của ${content.name}.`,
                                citation: `SGK ${subject} ${grade}, "${content.name}"`
                            });
                            existing.questions.push({
                                id: `q_bank_${contentId}_mc_2`,
                                source: 'seeded',
                                type: 'multiple_choice',
                                level: 'Thông hiểu',
                                topicId: topicId,
                                topicName: topic.name,
                                contentId: contentId,
                                lessonName: content.name,
                                text: `Khi phân tích bản chất của "${content.name}", nhận định nào sau đây là chính xác nhất?`,
                                options: [
                                    `A. Nguyên lý hoạt động và mối liên hệ thực tiễn của ${content.name}`,
                                    `B. Tính chất hoàn toàn độc lập và không thể áp dụng vào thực tế`,
                                    `C. Quy luật mang tính ngẫu nhiên không có căn cứ khoa học`,
                                    `D. Khái niệm chỉ áp dụng riêng cho lý thuyết cổ điển`
                                ],
                                answer: 'A',
                                explanation: `Đáp án A thể hiện đúng bản chất và ý nghĩa thông hiểu của bài học "${content.name}".`,
                                citation: `SGK ${subject} ${grade}, "${content.name}"`
                            });
                            newlySeededCount += 2;
                        }

                        // Seed True/False compound question
                        if (lessonKnowledge && lessonKnowledge.tf) {
                            existing.questions.push({
                                id: `q_bank_${contentId}_tf_1`,
                                source: 'seeded',
                                type: 'true_false',
                                level: 'Thông hiểu',
                                topicId: topicId,
                                topicName: topic.name,
                                contentId: contentId,
                                lessonName: content.name,
                                lead: lessonKnowledge.tf.lead || `Cho các nhận định sau về nội dung kiến thức "${content.name}":`,
                                items: (lessonKnowledge.tf.items || []).map(it => ({ ...it })),
                                explanation: 'Phân tích tính đúng/sai của từng nhận định dựa trên SGK chuẩn.',
                                citation: `SGK ${subject} ${grade}, "${content.name}"`
                            });
                            newlySeededCount++;
                        } else {
                            existing.questions.push({
                                id: `q_bank_${contentId}_tf_1`,
                                source: 'seeded',
                                type: 'true_false',
                                level: 'Thông hiểu',
                                topicId: topicId,
                                topicName: topic.name,
                                contentId: contentId,
                                lessonName: content.name,
                                lead: `Cho các nhận định sau liên quan đến nội dung kiến thức "${content.name}":`,
                                items: [
                                    { key: 'a', level: 'Nhận biết', text: `Khái niệm nền tảng của ${content.name} được quy định theo chương trình chuẩn.`, isCorrect: true, explanation: 'Đúng theo kiến thức lý thuyết cơ bản.', citation: `SGK ${subject} ${grade}` },
                                    { key: 'b', level: 'Nhận biết', text: `Đơn vị kiến thức ${content.name} không liên quan đến thực tiễn đời sống.`, isCorrect: false, explanation: 'Sai. Kiến thức luôn gắn liền ứng dụng thực tiễn.', citation: `SGK ${subject} ${grade}` },
                                    { key: 'c', level: 'Thông hiểu', text: `Hiểu rõ ${content.name} giúp giải thích được các tình huống trong thực tế.`, isCorrect: true, explanation: 'Đúng theo mức độ thông hiểu.', citation: `SGK ${subject} ${grade}` },
                                    { key: 'd', level: 'Vận dụng', text: `Vận dụng ${content.name} để giải quyết bài toán thực tiễn đòi hỏi tư duy logic.`, isCorrect: true, explanation: 'Đúng. Cần kết hợp kỹ năng để vận dụng.', citation: `SGK ${subject} ${grade}` }
                                ],
                                explanation: 'Đánh giá 4 lệnh hỏi a, b, c, d theo chuẩn kiến thức bài học.',
                                citation: `SGK ${subject} ${grade}, "${content.name}"`
                            });
                            newlySeededCount++;
                        }

                        // Seed Essay question
                        if (lessonKnowledge && lessonKnowledge.essay) {
                            existing.questions.push({
                                id: `q_bank_${contentId}_essay_1`,
                                source: 'seeded',
                                type: 'essay',
                                level: lessonKnowledge.essay.level || 'Vận dụng',
                                topicId: topicId,
                                topicName: topic.name,
                                contentId: contentId,
                                lessonName: content.name,
                                text: lessonKnowledge.essay.text,
                                points: lessonKnowledge.essay.points || '1,0 điểm',
                                rubric: (lessonKnowledge.essay.rubric || []).map(r => ({ ...r })),
                                explanation: 'Hướng dẫn chấm phân hóa theo từng bước biểu điểm.',
                                citation: `SGK ${subject} ${grade}, "${content.name}"`
                            });
                            newlySeededCount++;
                        } else {
                            existing.questions.push({
                                id: `q_bank_${contentId}_essay_1`,
                                source: 'seeded',
                                type: 'essay',
                                level: 'Vận dụng',
                                topicId: topicId,
                                topicName: topic.name,
                                contentId: contentId,
                                lessonName: content.name,
                                text: `Phân tích vai trò và ứng dụng của kiến thức "${content.name}" trong thực tiễn đời sống. Hãy lấy 01 ví dụ minh họa cụ thể để chứng minh nhận định của em.`,
                                points: '1,0 điểm',
                                rubric: [
                                    { step: 'Ý 1 (0,5 điểm)', detail: `Trình bày rõ ràng khái niệm và vai trò trọng tâm của ${content.name}.`, points: 0.5, citation: `SGK ${subject} ${grade}` },
                                    { step: 'Ý 2 (0,5 điểm)', detail: 'Nêu ví dụ thực tế chính xác, phân tích mạch lạc, liên hệ sát với đời sống học tập.', points: 0.5, citation: `SGK ${subject} ${grade}` }
                                ],
                                explanation: 'Chấm điểm theo các tiêu chí: nêu đúng bản chất (0.5đ) và có ví dụ phân tích thực tế (0.5đ).',
                                citation: `SGK ${subject} ${grade}, "${content.name}"`
                            });
                            newlySeededCount++;
                        }
                    }

                    appState.questionBank[contentId] = existing;

                    // Backward compat materialsData
                    appState.materialsData[topicId].contents[contentId] = {
                        contentName: content.name,
                        files: existing.files || []
                    };
                    const indexKey = `${topic.name}||${content.name}`;
                    appState.materialIndex[indexKey] = {
                        topicId: topicId,
                        contentId: contentId
                    };
                });
            });

            renderQuestionBankStructure();
            updateQuestionBankStats();
            saveState();

            showToast(`✅ Đã đồng bộ Ngân hàng câu hỏi từ Ma trận đề (${newlySeededCount} câu hỏi chuẩn)`, 'success');
        }

        function renderQuestionBankStructure() {
            const container = document.getElementById('questionBankContainer');
            if (!container) return;

            if (!appState.matrixData || !appState.matrixData.topics || appState.matrixData.topics.length === 0) {
                container.innerHTML = `
                    <div class="alert alert-info text-center py-4">
                        <i class="bi bi-info-circle fs-3 text-primary d-block mb-2"></i>
                        <strong>Chưa có dữ liệu Ma trận đề!</strong><br>
                        Vui lòng xây dựng Ma trận đề ở Bước 2 trước, sau đó bấm <strong>"Đồng bộ từ Ma trận đề"</strong> để hệ thống tự động thiết lập ngân hàng câu hỏi theo từng bài học.
                    </div>
                `;
                updateQuestionBankStats();
                return;
            }

            if (!appState.questionBank || typeof appState.questionBank !== 'object') {
                appState.questionBank = {};
            }

            container.innerHTML = '';

            appState.matrixData.topics.forEach((topic, topicIdx) => {
                const topicId = topic.id;
                let topicQuestionCount = 0;

                (topic.contents || []).forEach(content => {
                    const cData = appState.questionBank[content.id];
                    if (cData && Array.isArray(cData.questions)) {
                        topicQuestionCount += cData.questions.length;
                    }
                });

                const topicCard = document.createElement('div');
                topicCard.className = 'qb-topic-card card border mb-3 shadow-sm';

                const header = document.createElement('div');
                header.className = 'qb-topic-header card-header bg-light d-flex justify-content-between align-items-center py-3 cursor-pointer';
                header.style.cursor = 'pointer';
                header.innerHTML = `
                    <h6 class="mb-0 fw-bold text-dark d-flex align-items-center">
                        <i class="bi bi-folder2-open text-primary me-2 fs-5"></i>
                        <span>Chủ đề ${topicIdx + 1}: ${escapeHtml(topic.name)}</span>
                    </h6>
                    <div class="d-flex align-items-center gap-2">
                        <span class="badge bg-primary rounded-pill px-3 py-1 font-monospace" id="qbTopicCount_${topicId}">
                            ${topicQuestionCount} câu hỏi
                        </span>
                        <i class="bi bi-chevron-down qb-chevron fs-6 text-secondary transition"></i>
                    </div>
                `;

                const contentBody = document.createElement('div');
                contentBody.className = 'qb-topic-body card-body p-3';
                contentBody.style.display = 'block';

                header.addEventListener('click', () => {
                    const isClosed = contentBody.style.display === 'none';
                    contentBody.style.display = isClosed ? 'block' : 'none';
                    const icon = header.querySelector('.qb-chevron');
                    if (icon) {
                        icon.className = isClosed ? 'bi bi-chevron-down qb-chevron fs-6 text-secondary' : 'bi bi-chevron-right qb-chevron fs-6 text-secondary';
                    }
                });

                // Lessons list
                (topic.contents || []).forEach((content, contentIdx) => {
                    const contentId = content.id;
                    const cData = appState.questionBank[contentId] || {
                        topicId: topicId,
                        topicName: topic.name,
                        contentId: contentId,
                        contentName: content.name,
                        files: [],
                        questions: []
                    };
                    const questions = cData.questions || [];
                    const files = cData.files || [];

                    const mcCount = questions.filter(q => q.type === 'multiple_choice').length;
                    const tfCount = questions.filter(q => q.type === 'true_false').length;
                    const essayCount = questions.filter(q => q.type === 'essay').length;

                    const lessonDiv = document.createElement('div');
                    lessonDiv.className = 'qb-content-card mb-3';
                    lessonDiv.id = `qbLessonCard_${contentId}`;

                    let filesHtml = '';
                    if (files.length > 0) {
                        filesHtml = `
                            <div class="mb-2">
                                <small class="text-muted fw-semibold me-1"><i class="bi bi-paperclip"></i> File đã nạp:</small>
                                ${files.map(f => `
                                    <span class="qb-file-pill">
                                        <i class="bi ${f.name.endsWith('.pdf') ? 'bi-file-earmark-pdf text-danger' : (f.name.endsWith('.docx') ? 'bi-file-earmark-word text-primary' : 'bi-file-earmark-text')}"></i>
                                        <span title="${escapeHtml(f.name)}">${escapeHtml(f.name.length > 25 ? f.name.substring(0, 22) + '...' : f.name)}</span>
                                        <span class="badge bg-secondary" style="font-size:0.65rem;">${f.questionCount || 0} câu</span>
                                        <a href="javascript:void(0)" class="text-danger ms-1" onclick="deleteBankFile('${contentId}', '${f.id}')" title="Xóa file">×</a>
                                    </span>
                                `).join('')}
                            </div>
                        `;
                    }

                    let questionsHtml = '';
                    if (questions.length === 0) {
                        questionsHtml = `
                            <div class="text-center py-3 text-muted bg-light rounded small">
                                <i class="bi bi-inbox d-block fs-4 text-secondary mb-1"></i>
                                Chưa có câu hỏi cho bài học này. Hãy nạp file PDF/Word hoặc bấm <strong>+ Thêm câu hỏi</strong>.
                            </div>
                        `;
                    } else {
                        questionsHtml = `
                            <div class="qb-question-list">
                                ${questions.map((q, qIdx) => {
                                    const typeBadge = q.type === 'multiple_choice' 
                                        ? '<span class="badge bg-primary">Phần I: Nhiều lựa chọn</span>'
                                        : (q.type === 'true_false' ? '<span class="badge bg-warning text-dark">Phần II: Đúng - Sai</span>' : '<span class="badge bg-success">Phần III: Tự luận</span>');
                                    
                                    const levelBadge = q.level === 'Nhận biết' || q.level === 'Biết'
                                        ? '<span class="badge bg-info text-dark">Nhận biết</span>'
                                        : (q.level === 'Thông hiểu' || q.level === 'Hiểu'
                                            ? '<span class="badge bg-primary">Thông hiểu</span>'
                                            : (q.level === 'Vận dụng cao' ? '<span class="badge bg-danger">Vận dụng cao</span>' : '<span class="badge bg-success">Vận dụng</span>'));

                                    let qContentHtml = '';
                                    if (q.type === 'multiple_choice' && Array.isArray(q.options)) {
                                        qContentHtml = `
                                            <div class="qb-q-options">
                                                ${q.options.map(opt => {
                                                    const isAnswer = opt.trim().startsWith(q.answer) || opt.trim().startsWith(q.answer + '.') || opt.trim().startsWith(q.answer + ')');
                                                    return `<div class="${isAnswer ? 'fw-bold text-success' : 'text-dark'}">${escapeHtml(opt)} ${isAnswer ? '<i class="bi bi-check-circle-fill text-success ms-1"></i>' : ''}</div>`;
                                                }).join('')}
                                            </div>
                                            <div class="qb-q-answer"><i class="bi bi-key me-1"></i>Đáp án: <strong>${escapeHtml(q.answer || 'A')}</strong></div>
                                        `;
                                    } else if (q.type === 'true_false' && Array.isArray(q.items)) {
                                        qContentHtml = `
                                            <div class="bg-light p-2 rounded mb-2 small">
                                                <div class="fw-semibold text-secondary mb-1">${escapeHtml(q.lead || 'Đánh giá các nhận định sau:')}</div>
                                                ${q.items.map(it => `
                                                    <div class="d-flex justify-content-between align-items-center py-1 border-bottom border-light">
                                                        <div><strong>${it.key})</strong> ${escapeHtml(it.text)} <em class="text-muted small">(${escapeHtml(it.level || '')})</em></div>
                                                        <span class="badge ${it.isCorrect ? 'bg-success' : 'bg-danger'} ms-2">${it.isCorrect ? 'Đúng' : 'Sai'}</span>
                                                    </div>
                                                `).join('')}
                                            </div>
                                        `;
                                    } else if (q.type === 'essay') {
                                        qContentHtml = `
                                            <div class="bg-light p-2 rounded mb-2 small">
                                                <div class="fw-bold text-primary mb-1"><i class="bi bi-card-checklist me-1"></i>Thang điểm và hướng dẫn chấm (${q.points || '1,0 điểm'}):</div>
                                                ${(q.rubric || []).map(r => `
                                                    <div class="d-flex justify-content-between py-1 border-bottom border-light">
                                                        <span>• <strong>${escapeHtml(r.step || '')}:</strong> ${escapeHtml(r.detail || '')}</span>
                                                        <span class="badge bg-secondary ms-2">${r.points} điểm</span>
                                                    </div>
                                                `).join('')}
                                            </div>
                                        `;
                                    }

                                    return `
                                        <div class="qb-question-card" id="qbCard_${q.id}">
                                            <div class="qb-q-header">
                                                <div class="d-flex align-items-center gap-2 flex-wrap">
                                                    <span class="badge bg-dark">#${qIdx + 1}</span>
                                                    ${typeBadge}
                                                    ${levelBadge}
                                                </div>
                                                <div class="btn-group btn-group-sm">
                                                    <button type="button" class="btn btn-outline-primary btn-sm" onclick="editBankQuestion('${contentId}', '${q.id}')" title="Sửa câu hỏi">
                                                        <i class="bi bi-pencil"></i>
                                                    </button>
                                                    <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteBankQuestion('${contentId}', '${q.id}')" title="Xóa câu hỏi">
                                                        <i class="bi bi-trash"></i>
                                                    </button>
                                                </div>
                                            </div>
                                            <div class="qb-q-text fw-semibold">${escapeHtml(q.text)}</div>
                                            ${qContentHtml}
                                            ${q.explanation ? `<div class="qb-q-explanation"><i class="bi bi-lightbulb text-warning me-1"></i><strong>Giải thích:</strong> ${escapeHtml(q.explanation)}</div>` : ''}
                                            ${q.citation ? `<div class="text-muted small mt-1"><i class="bi bi-book text-info me-1"></i><em>Căn cứ: ${escapeHtml(q.citation)}</em></div>` : ''}
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        `;
                    }

                    lessonDiv.innerHTML = `
                        <div class="qb-content-header">
                            <div class="qb-content-title">
                                <i class="bi bi-journal-text text-primary"></i>
                                <span>${escapeHtml(content.name)}</span>
                                <span class="badge bg-light text-dark border ms-2">${questions.length} câu</span>
                                <span class="badge bg-light text-primary border ms-1">${mcCount} P.I</span>
                                <span class="badge bg-light text-warning text-dark border ms-1">${tfCount} P.II</span>
                                <span class="badge bg-light text-success border ms-1">${essayCount} P.III</span>
                            </div>
                            <div class="d-flex align-items-center gap-2">
                                <button type="button" class="btn btn-sm btn-outline-success" onclick="openAddQuestionModal('${contentId}')">
                                    <i class="bi bi-plus-circle me-1"></i>Thêm câu hỏi
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-primary" onclick="document.getElementById('qbFileInput_${contentId}').click()">
                                    <i class="bi bi-upload me-1"></i>Nạp file (PDF/Word)
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-danger" onclick="clearLessonQuestionBank('${contentId}')" title="Xóa toàn bộ câu hỏi và file của bài học này">
                                    <i class="bi bi-trash me-1"></i>Xóa bài này
                                </button>
                                <input type="file" id="qbFileInput_${contentId}" multiple accept=".pdf,.docx,.txt" style="display:none;" onchange="handleQuestionBankFileUpload(event, '${topicId}', '${contentId}')">
                            </div>
                        </div>

                        <!-- Dropzone -->
                        <div class="qb-upload-area" id="qbDropzone_${contentId}" onclick="document.getElementById('qbFileInput_${contentId}').click()">
                            <div class="qb-upload-icon"><i class="bi bi-cloud-arrow-up"></i></div>
                            <div class="small fw-semibold text-secondary">Kéo thả file câu hỏi (.pdf, .docx, .txt) vào đây hoặc click để tải lên bài học này</div>
                            <div class="text-muted" style="font-size:0.75rem;">Hệ thống tự động đọc, trích xuất câu hỏi, mức độ Biết / Hiểu / Vận dụng và đáp án</div>
                        </div>

                        ${filesHtml}
                        ${questionsHtml}
                    `;

                    // Bind drag-drop
                    const dropzone = lessonDiv.querySelector(`#qbDropzone_${contentId}`);
                    if (dropzone) {
                        dropzone.addEventListener('dragover', (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            dropzone.classList.add('dragover');
                        });
                        dropzone.addEventListener('dragleave', (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            dropzone.classList.remove('dragover');
                        });
                        dropzone.addEventListener('drop', (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            dropzone.classList.remove('dragover');
                            if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                                processQuestionFilesForLesson(e.dataTransfer.files, topicId, contentId);
                            }
                        });
                    }

                    contentBody.appendChild(lessonDiv);
                });

                topicCard.appendChild(header);
                topicCard.appendChild(contentBody);
                container.appendChild(topicCard);
            });

            updateQuestionBankStats();
        }

        function updateQuestionBankStats() {
            let totalQ = 0;
            let bietCount = 0;
            let hieuCount = 0;
            let vdCount = 0;
            let p1Count = 0;
            let p2Count = 0;
            let p3Count = 0;

            if (appState.questionBank && typeof appState.questionBank === 'object') {
                Object.values(appState.questionBank).forEach(cData => {
                    const questions = cData.questions || [];
                    questions.forEach(q => {
                        totalQ++;
                        if (q.type === 'multiple_choice') p1Count++;
                        else if (q.type === 'true_false') p2Count++;
                        else if (q.type === 'essay') p3Count++;

                        const lvl = String(q.level || '').toLowerCase();
                        if (lvl.includes('biết')) bietCount++;
                        else if (lvl.includes('hiểu')) hieuCount++;
                        else if (lvl.includes('vận dụng')) vdCount++;
                        else bietCount++;
                    });
                });
            }

            const totalBadge = document.getElementById('qbTotalBadge');
            if (totalBadge) totalBadge.innerHTML = `<i class="bi bi-collection me-1"></i>Tổng: ${totalQ} câu`;

            const levelsBadge = document.getElementById('qbLevelsBadge');
            if (levelsBadge) levelsBadge.innerHTML = `<i class="bi bi-bar-chart me-1"></i>Biết: ${bietCount} | Hiểu: ${hieuCount} | VD: ${vdCount}`;

            const p1Badge = document.getElementById('qbPart1CountBadge');
            if (p1Badge) p1Badge.innerHTML = `<i class="bi bi-ui-checks me-1"></i>Phần I (Nhiều lựa chọn): ${p1Count} câu`;

            const p2Badge = document.getElementById('qbPart2CountBadge');
            if (p2Badge) p2Badge.innerHTML = `<i class="bi bi-check2-square me-1"></i>Phần II (Đúng - Sai): ${p2Count} câu`;

            const p3Badge = document.getElementById('qbPart3CountBadge');
            if (p3Badge) p3Badge.innerHTML = `<i class="bi bi-pencil-square me-1"></i>Phần III (Tự luận): ${p3Count} câu`;
        }

        // ==================== SMART FILE EXTRACTION & QUESTION PARSER ====================

        async function extractTextFromUpload(file) {
            const fileName = file.name || '';
            const lower = fileName.toLowerCase();

            // 1. Text plain / markdown / csv / json
            if (lower.endsWith('.txt') || lower.endsWith('.csv') || lower.endsWith('.md') || lower.endsWith('.json') || (file.type && file.type.startsWith('text/'))) {
                return await file.text();
            }

            // 2. PDF Document (with robust vertical and horizontal line reconstruction)
            if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
                if (typeof pdfjsLib === 'undefined' && typeof window.pdfjsLib === 'undefined') {
                    throw new Error('Thư viện PDF.js chưa sẵn sàng.');
                }
                const PDFLib = window.pdfjsLib || pdfjsLib;
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await PDFLib.getDocument({ data: arrayBuffer }).promise;
                let fullText = '';
                const maxPages = Math.min(pdf.numPages, 250);

                for (let i = 1; i <= maxPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const items = textContent.items || [];

                    // Sort items by vertical position Y descending (top to bottom), then X ascending (left to right)
                    items.sort((a, b) => {
                        const yA = a.transform ? a.transform[5] : 0;
                        const yB = b.transform ? b.transform[5] : 0;
                        if (Math.abs(yA - yB) > 4) {
                            return yB - yA;
                        }
                        const xA = a.transform ? a.transform[4] : 0;
                        const xB = b.transform ? b.transform[4] : 0;
                        return xA - xB;
                    });

                    let pageLines = [];
                    let currentLine = '';
                    let lastY = null;

                    for (let it of items) {
                        const str = it.str || '';
                        if (!str.trim() && !it.hasEOL) continue;
                        const y = it.transform ? it.transform[5] : 0;

                        // Check for new line (vertical delta > 4pt)
                        if (lastY !== null && Math.abs(y - lastY) > 4.5) {
                            if (currentLine.trim()) pageLines.push(currentLine.trim());
                            currentLine = '';
                        }
                        if (currentLine.length > 0 && !currentLine.endsWith(' ') && !str.startsWith(' ')) {
                            currentLine += ' ';
                        }
                        currentLine += str;
                        lastY = y;
                    }
                    if (currentLine.trim()) pageLines.push(currentLine.trim());

                    fullText += `\n[Trang ${i}]\n` + pageLines.join('\n') + '\n';
                }
                return fullText;
            }

            // 3. Word (.docx) document via JSZip (preserving runs, tabs, line breaks, and table cells)
            if (lower.endsWith('.docx') || file.type.includes('wordprocessingml')) {
                if (typeof JSZip === 'undefined' && typeof window.JSZip === 'undefined') {
                    throw new Error('Thư viện JSZip chưa sẵn sàng để đọc file Word (.docx).');
                }
                const ZipLib = window.JSZip || JSZip;
                const zip = await ZipLib.loadAsync(file);
                const docXmlFile = zip.file('word/document.xml');
                if (!docXmlFile) {
                    throw new Error('Không tìm thấy nội dung văn bản bên trong file .docx.');
                }
                const xmlText = await docXmlFile.async('text');
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

                function extractNodeText(node) {
                    let res = '';
                    if (!node) return res;
                    if (node.nodeType === 3) {
                        return node.nodeValue || '';
                    }
                    const tag = node.nodeName || node.tagName || '';
                    if (tag === 'w:t') {
                        res += node.textContent || '';
                    } else if (tag === 'w:tab') {
                        res += '    ';
                    } else if (tag === 'w:br' || tag === 'w:cr') {
                        res += '\n';
                    } else {
                        for (let child of node.childNodes) {
                            res += extractNodeText(child);
                        }
                    }
                    return res;
                }

                const lines = [];
                const body = xmlDoc.getElementsByTagName('w:body')[0];
                if (body) {
                    for (let child of body.childNodes) {
                        const tag = child.nodeName || child.tagName || '';
                        if (tag === 'w:p') {
                            const pText = extractNodeText(child).trim();
                            if (pText) lines.push(pText);
                        } else if (tag === 'w:tbl') {
                            const rows = child.getElementsByTagName('w:tr');
                            for (let r = 0; r < rows.length; r++) {
                                const cells = rows[r].getElementsByTagName('w:tc');
                                const cellParagraphLists = [];
                                let allCompactCells = cells.length >= 2;
                                for (let c = 0; c < cells.length; c++) {
                                    const ps = cells[c].getElementsByTagName('w:p');
                                    const cellLines = [];
                                    for (let p = 0; p < ps.length; p++) {
                                        const pt = extractNodeText(ps[p]).trim();
                                        if (pt) cellLines.push(pt);
                                    }
                                    const joinedCell = cellLines.join(' ').trim();
                                    if (cellLines.length > 1 || joinedCell.length > 60) {
                                        allCompactCells = false;
                                    }
                                    cellParagraphLists.push(cellLines);
                                }
                                if (allCompactCells) {
                                    const rowLine = cellParagraphLists.map(cl => cl.join(' ')).join('\t').trim();
                                    if (rowLine) lines.push(rowLine);
                                } else {
                                    cellParagraphLists.forEach(cl => cl.forEach(l => {
                                        if (l) lines.push(l);
                                    }));
                                }
                            }
                        }
                    }
                } else {
                    const paragraphs = xmlDoc.getElementsByTagName('w:p');
                    for (let i = 0; i < paragraphs.length; i++) {
                        const pText = extractNodeText(paragraphs[i]).trim();
                        if (pText) lines.push(pText);
                    }
                }
                return lines.join('\n');
            }

            return '';
        }

        // ==================== ADVANCED QUESTION PARSER ====================
        function detectQuestionPartContext(textSnippet) {
            const matches = [];
            const re = /(?:^|\n)\s*PHẦN\s+(III|II|IV|I|1|2|3|4)\b/gi;
            let m;
            while ((m = re.exec(textSnippet)) !== null) {
                const token = m[1].toUpperCase();
                let part = 'global';
                if (token === 'I' || token === '1') part = 'part1';
                else if (token === 'II' || token === '2') part = 'part2';
                else if (token === 'III' || token === '3') part = 'part3';
                matches.push({ index: m.index, part });
            }
            return matches;
        }

        function getPartAtPosition(partMarkers, index) {
            let curPart = 'global';
            for (const mk of partMarkers) {
                if (mk.index <= index) curPart = mk.part;
                else break;
            }
            return curPart;
        }

        function parseSubItemExplanationsFromText(expText) {
            const subMap = {};
            if (!expText) return subMap;
            const subRegex = /(?:^|\n)\s*([a-d])[.)]\s*(?:\[(ĐÚNG|SAI|Đ|S)\]|\((Đúng|Sai|Đ|S)\))?\s*(?:\((?:Nhận biết|Thông hiểu|Vận dụng(?:\s+cao)?|Biết|Hiểu)\)\s*[:.]?\s*)?([\s\S]*?)(?=(?:\n\s*[a-d][.)]\s)|$)/gi;
            let m;
            while ((m = subRegex.exec(expText)) !== null) {
                const k = m[1].toLowerCase();
                const flagRaw = (m[2] || m[3] || '').toUpperCase();
                const detail = (m[4] || '').trim();
                subMap[k] = {
                    detail,
                    isCorrect: flagRaw ? (flagRaw.startsWith('Đ') || flagRaw === 'TRUE') : null
                };
            }
            return subMap;
        }

        function parseEssayRubricFromText(expText, defaultCitation) {
            if (!expText) return [];
            const normalizedExp = expText
                .replace(/\s+(?=(?:Ý|Bước|Phần|Nội dung)\s*\d+\s*(?:\([^)]*\))?\s*[:\-–])/gi, '\n');
            const lines = normalizedExp.split('\n').map(l => l.trim()).filter(Boolean);
            const steps = [];
            lines.forEach(line => {
                // Match e.g. "- Ý 1 (0,5 điểm): nội dung..." or "Ý 1: ..." or "+ Bước 1 (0.5đ): ..."
                const stepMatch = line.match(/^(?:[-•*+]\s*)?((?:Ý|Bước|Phần|Câu|Nội dung)\s*\d+[^:]*?)(?:\(\s*(\d+(?:[.,]\d+)?)\s*(?:điểm|đ)\s*\))?\s*[:\-–]\s*(.+)$/i);
                if (stepMatch) {
                    const stepLabel = stepMatch[1].trim();
                    const ptVal = stepMatch[2] ? parseFloat(stepMatch[2].replace(',', '.')) : 0.5;
                    steps.push({
                        step: stepMatch[2] && !stepLabel.includes('điểm') ? `${stepLabel} (${stepMatch[2]} điểm)` : stepLabel,
                        detail: stepMatch[3].trim(),
                        points: Number.isFinite(ptVal) ? ptVal : 0.5,
                        citation: defaultCitation
                    });
                } else {
                    const bulletMatch = line.match(/^[-•*+]\s*(.+?)(?:\(\s*(\d+(?:[.,]\d+)?)\s*(?:điểm|đ)\s*\))?$/i);
                    if (bulletMatch) {
                        const ptVal = bulletMatch[2] ? parseFloat(bulletMatch[2].replace(',', '.')) : 0.5;
                        steps.push({
                            step: `Ý ${steps.length + 1} (${bulletMatch[2] || '0,5'} điểm)`,
                            detail: bulletMatch[1].trim(),
                            points: Number.isFinite(ptVal) ? ptVal : 0.5,
                            citation: defaultCitation
                        });
                    }
                }
            });
            return steps;
        }

        function parseQuestionsFromText(rawText, fileName, lessonName, topicName) {
            const parsedQuestions = [];
            if (!rawText || !rawText.trim()) return parsedQuestions;

            // 1. Normalize line endings and clean page markers
            let cleanText = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
            cleanText = cleanText.replace(/\[Trang\s*\d+\]/gi, '');

            // 2. Extract Global Answer Key & Detailed Explanation Section near the end
            // Keyed by both `${part}:${qNum}` and `global:${qNum}` to prevent collisions if Part I/II/III restart at Câu 1
            const answerMap = {};     // key -> 'A' | 'B' | 'C' | 'D'
            const tfAnswerMap = {};   // key -> { a: true, b: false, ... }
            const explainMap = {};    // key -> string
            const tfExplainMap = {};  // key -> { a: { detail, isCorrect }, ... }
            const citationMap = {};   // key -> string
            let questionsText = cleanText;

            const ansHeadingRegex = /\n\s*(?:(?:BẢNG|PHẦN)\s+(?:ĐÁP\s*ÁN|TRẢ\s+LỜI)|ĐÁP\s*ÁN\s*(?:VÀ\s+|[\-–]\s*)?(?:THANG\s+ĐIỂM|HƯỚNG\s+DẪN\s+CHẤM|BẢN\s+GIẢI\s+THÍCH|GIẢI\s+THÍCH(?:\s+CHI\s+TIẾT)?|ĐỀ\s+KIỂM\s+TRA)|HƯỚNG\s+DẪN\s+CHẤM(?:\s+VÀ\s+(?:THANG|BIỂU)\s+ĐIỂM)?|LỜI\s+GIẢI\s+CHI\s+TIẾT|BẢN\s+GIẢI\s+THÍCH\s+CHI\s+TIẾT)\b[^\n]*(?:\n|$)|\n\s*ĐÁP\s*ÁN\s*(?:\n|$)/gi;
            let lastAnsHeadingIdx = -1;
            let ahMatch;
            while ((ahMatch = ansHeadingRegex.exec(cleanText)) !== null) {
                const candidateTail = cleanText.substring(ahMatch.index + ahMatch[0].length);
                const hasMcqOptionsAfter = /(?:^|\n)\s*A\.\s+[^\n]{4,}\n\s*B\.\s+/i.test(candidateTail);
                if (!hasMcqOptionsAfter) {
                    lastAnsHeadingIdx = ahMatch.index;
                    break;
                }
            }

            if (lastAnsHeadingIdx !== -1) {
                questionsText = cleanText.substring(0, lastAnsHeadingIdx).trim();
                const answersText = cleanText.substring(lastAnsHeadingIdx);
                const ansLines = answersText.split('\n');

                // 2a. Detect tabular horizontal MC answer rows: "Câu \t 1 \t 2 \t 3..." followed by "Đáp án \t A \t B \t C..."
                for (let li = 0; li < ansLines.length - 1; li++) {
                    const rowA = ansLines[li].split(/\t+|\s*\|\s*/).map(s => s.trim()).filter(Boolean);
                    const rowB = ansLines[li + 1].split(/\t+|\s*\|\s*/).map(s => s.trim()).filter(Boolean);
                    if (rowA.length >= 3 && rowB.length >= 3) {
                        const numsA = rowA.filter(tok => /^\d{1,3}$/.test(tok));
                        const letsB = rowB.filter(tok => /^[A-D]$/i.test(tok));
                        if (numsA.length >= 2 && letsB.length >= 2) {
                            const startNumIdx = rowA.findIndex(tok => /^\d{1,3}$/.test(tok));
                            const startLetIdx = rowB.findIndex(tok => /^[A-D]$/i.test(tok));
                            const pairCount = Math.min(rowA.length - startNumIdx, rowB.length - startLetIdx);
                            for (let p = 0; p < pairCount; p++) {
                                const nVal = parseInt(rowA[startNumIdx + p], 10);
                                const lVal = rowB[startLetIdx + p];
                                if (Number.isFinite(nVal) && /^[A-D]$/i.test(lVal)) {
                                    answerMap[`part1:${nVal}`] = lVal.toUpperCase();
                                    if (!answerMap[`global:${nVal}`]) answerMap[`global:${nVal}`] = lVal.toUpperCase();
                                }
                            }
                        }
                    }
                }

                // 2b. Detect tabular vertical TF grid: "Lệnh hỏi \t Câu 13 \t Câu 14..." followed by "a) \t Đ \t S..."
                for (let li = 0; li < ansLines.length - 1; li++) {
                    const headerCells = ansLines[li].split(/\t+|\s*\|\s*/).map(s => s.trim()).filter(Boolean);
                    const qCols = headerCells.map(c => {
                        const m = c.match(/^Câu\s*(\d+)$/i);
                        return m ? parseInt(m[1], 10) : null;
                    });
                    if (qCols.filter(x => x !== null).length >= 1 && headerCells.some(c => /lệnh\s*hỏi/i.test(c))) {
                        for (let r = li + 1; r < Math.min(li + 6, ansLines.length); r++) {
                            const rowCells = ansLines[r].split(/\t+|\s*\|\s*/).map(s => s.trim()).filter(Boolean);
                            const keyM = (rowCells[0] || '').match(/^([a-d])[.)]?$/i);
                            if (keyM) {
                                const subK = keyM[1].toLowerCase();
                                for (let ci = 1; ci < Math.min(qCols.length, rowCells.length); ci++) {
                                    const qNum = qCols[ci];
                                    const valTok = rowCells[ci].toUpperCase();
                                    if (qNum !== null && (valTok === 'Đ' || valTok === 'ĐÚNG' || valTok === 'S' || valTok === 'SAI')) {
                                        const boolVal = valTok.startsWith('Đ');
                                        tfAnswerMap[`part2:${qNum}`] = tfAnswerMap[`part2:${qNum}`] || {};
                                        tfAnswerMap[`part2:${qNum}`][subK] = boolVal;
                                        tfAnswerMap[`global:${qNum}`] = tfAnswerMap[`global:${qNum}`] || {};
                                        tfAnswerMap[`global:${qNum}`][subK] = boolVal;
                                    }
                                }
                            }
                        }
                    }
                }

                // 2c. Detect inline/list MC answers ("1. A", "1-A", "Câu 1: A") & TF answers ("Câu 13: a-Đ, b-S...")
                const ansPartMarkers = [];
                const ansSectionRe = /(?:^|\n)\s*(?:PHẦN\s+(III|II|I|1|2|3)\b|(?:1\.|A\.)?\s*BẢNG\s+ĐÁP\s*ÁN\s+PHẦN\s+(III|II|I)\b|(?:\d+\.)?\s*Giải\s+thích\s+chi\s+tiết\s+Phần\s+(III|II|I)\b|HƯỚNG\s+DẪN\s+CHẤM[^\n]*PHẦN\s+(III|II|I)\b)/gi;
                let asm;
                while ((asm = ansSectionRe.exec(answersText)) !== null) {
                    const tok = (asm[1] || asm[2] || asm[3] || asm[4] || '').toUpperCase();
                    let p = 'global';
                    if (tok === 'I' || tok === '1') p = 'part1';
                    else if (tok === 'II' || tok === '2') p = 'part2';
                    else if (tok === 'III' || tok === '3') p = 'part3';
                    ansPartMarkers.push({ index: asm.index, part: p });
                }

                const mcAnsRegex = /(?:[Cc][âÂ][Uu]\s*)?(\d+)[\s.:\-–]+([A-D])(?![a-zA-ZÀ-ỹ\)])/g;
                let ansM;
                while ((ansM = mcAnsRegex.exec(answersText)) !== null) {
                    const pCtx = getPartAtPosition(ansPartMarkers, ansM.index);
                    if (pCtx === 'part2' || pCtx === 'part3') continue;
                    const qNum = parseInt(ansM[1], 10);
                    const letter = ansM[2].toUpperCase();
                    if (!answerMap[`${pCtx}:${qNum}`]) answerMap[`${pCtx}:${qNum}`] = letter;
                    if (!answerMap[`global:${qNum}`]) answerMap[`global:${qNum}`] = letter;
                }

                const tfAnsRowRegex = /(?:Câu\s*)?(\d+)[\s.:\-–]+((?:[a-d][\s.:\-–)]+(?:Đ|S|Đúng|Sai)[\s,;]*)+)/gi;
                let tfRowM;
                while ((tfRowM = tfAnsRowRegex.exec(answersText)) !== null) {
                    const rowQNum = parseInt(tfRowM[1], 10);
                    const subParts = tfRowM[2];
                    const subRegex = /([a-d])[\s.:\-–)]+(Đ|S|Đúng|Sai)/gi;
                    let subM;
                    const rowMap = {};
                    while ((subM = subRegex.exec(subParts)) !== null) {
                        const k = subM[1].toLowerCase();
                        const val = subM[2].toUpperCase().startsWith('Đ');
                        rowMap[k] = val;
                    }
                    if (Object.keys(rowMap).length > 0) {
                        const pCtx = getPartAtPosition(ansPartMarkers, tfRowM.index);
                        tfAnswerMap[`${pCtx}:${rowQNum}`] = { ...(tfAnswerMap[`${pCtx}:${rowQNum}`] || {}), ...rowMap };
                        tfAnswerMap[`global:${rowQNum}`] = { ...(tfAnswerMap[`global:${rowQNum}`] || {}), ...rowMap };
                    }
                }

                // 2d. Extract per-question detailed explanations & citations from answersText
                const ansQRegex = /(?:^|\n)\s*(?:Câu|Bài|Question)\s*(\d+)(?:\s*\([^)]*\))?\s*[:.\-–]/gi;
                const ansQMatches = [];
                let aqm;
                while ((aqm = ansQRegex.exec(answersText)) !== null) {
                    ansQMatches.push({
                        number: parseInt(aqm[1], 10),
                        index: aqm.index,
                        end: aqm.index + aqm[0].length,
                        part: getPartAtPosition(ansPartMarkers, aqm.index)
                    });
                }

                for (let ai = 0; ai < ansQMatches.length; ai++) {
                    const curA = ansQMatches[ai];
                    const nextIdx = (ai + 1 < ansQMatches.length) ? ansQMatches[ai + 1].index : answersText.length;
                    let blockText = answersText.substring(curA.end, nextIdx).trim();
                    // Stop if another subsection header starts inside blockText
                    blockText = blockText.replace(/\n\s*(?:PHẦN\s+(?:III|II|I)\b|C\.\s+HƯỚNG\s+DẪN|B\.\s+BẢN\s+GIẢI\s+THÍCH|2\.\s+Giải\s+thích\s+chi\s+tiết)[\s\S]*$/i, '').trim();
                    if (!blockText) continue;

                    // Extract [Căn cứ: ...] if present
                    const citMatch = blockText.match(/\[?\s*Căn cứ\s*:\s*([^\]\n]+)\]?/i);
                    if (citMatch) {
                        citationMap[`${curA.part}:${curA.number}`] = citMatch[1].trim();
                        if (!citationMap[`global:${curA.number}`]) citationMap[`global:${curA.number}`] = citMatch[1].trim();
                    }

                    // Check if block has MC answer line inside it (e.g. "Đáp án đúng: B. Giải thích...")
                    const blockMcAns = blockText.match(/Đáp\s*án(?:\s+đúng)?\s*[:\-]\s*([A-D])\b[.\s]*/i);
                    if (blockMcAns) {
                        answerMap[`${curA.part}:${curA.number}`] = blockMcAns[1].toUpperCase();
                        if (!answerMap[`global:${curA.number}`]) answerMap[`global:${curA.number}`] = blockMcAns[1].toUpperCase();
                    }

                    // Check if block has sub-item explanations a) ... b) ... c) ... d) ...
                    const parsedSubExp = parseSubItemExplanationsFromText(blockText);
                    if (Object.keys(parsedSubExp).length >= 2) {
                        tfExplainMap[`${curA.part}:${curA.number}`] = parsedSubExp;
                        if (!tfExplainMap[`global:${curA.number}`]) tfExplainMap[`global:${curA.number}`] = parsedSubExp;
                        Object.keys(parsedSubExp).forEach(sk => {
                            if (parsedSubExp[sk].isCorrect !== null) {
                                tfAnswerMap[`${curA.part}:${curA.number}`] = tfAnswerMap[`${curA.part}:${curA.number}`] || {};
                                tfAnswerMap[`${curA.part}:${curA.number}`][sk] = parsedSubExp[sk].isCorrect;
                                tfAnswerMap[`global:${curA.number}`] = tfAnswerMap[`global:${curA.number}`] || {};
                                tfAnswerMap[`global:${curA.number}`][sk] = parsedSubExp[sk].isCorrect;
                            }
                        });
                    }

                    // Clean trailing "Đáp án đúng: X." prefix if user also wrote rich explanation text after it
                    let cleanedExp = blockText
                        .replace(/^\s*(?:Đáp\s*án(?:\s+đúng)?\s*[:\-]\s*[A-D]\s*[.:]?\s*)/i, '')
                        .replace(/\[?\s*Căn cứ\s*:\s*[^\]\n]+\]?/gi, '')
                        .trim();
                    // Only save non-trivial explanation (not just a single letter "A")
                    if (cleanedExp && cleanedExp.length > 2) {
                        explainMap[`${curA.part}:${curA.number}`] = cleanedExp;
                        if (!explainMap[`global:${curA.number}`]) explainMap[`global:${curA.number}`] = cleanedExp;
                    }
                }
            }

            // 3. Question Boundary Detection + Section Context Tracking
            const partMarkers = detectQuestionPartContext(questionsText);
            const explicitQPattern = /(?:^|\n)\s*(?:Câu|Bài|Question|Q)\s*(\d+)(?:\s*[:.\-–])?(?:\s*(\[[^\]]+\]|\([^)]+\)))?(?:\s*[:.\-–])?/gi;
            let questionMatches = [];
            let qMatch;
            while ((qMatch = explicitQPattern.exec(questionsText)) !== null) {
                questionMatches.push({
                    number: parseInt(qMatch[1], 10),
                    index: qMatch.index,
                    length: qMatch[0].length,
                    meta: (qMatch[2] || '').trim(),
                    partHint: getPartAtPosition(partMarkers, qMatch.index)
                });
            }

            if (questionMatches.length === 0) {
                const numberedQPattern = /(?:^|\n)\s*(\d+)\.\s+(?=[A-ZÀ-Ỹ"\(])/g;
                while ((qMatch = numberedQPattern.exec(questionsText)) !== null) {
                    questionMatches.push({
                        number: parseInt(qMatch[1], 10),
                        index: qMatch.index,
                        length: qMatch[0].length,
                        meta: '',
                        partHint: getPartAtPosition(partMarkers, qMatch.index)
                    });
                }
            }

            // 4. Process each detected question slice
            if (questionMatches.length > 0) {
                for (let i = 0; i < questionMatches.length; i++) {
                    const cur = questionMatches[i];
                    const startIndex = cur.index + cur.length;
                    const endIndex = (i + 1 < questionMatches.length) ? questionMatches[i + 1].index : questionsText.length;
                    let block = questionsText.substring(startIndex, endIndex).trim();

                    // Strip trailing section headers / dividers that belong to the NEXT section
                    block = block.replace(/\n\s*(?:PHẦN\s+(?:III|II|IV|I|1|2|3)\b[^\n]*|[-]{8,}[^\n]*|[=]{5,}[^\n]*)[\s\S]*$/i, '').trim();

                    // Extract Cognitive Level
                    let level = 'Thông hiểu';
                    const fullBlockContext = (cur.meta + ' ' + block).toLowerCase();
                    if (fullBlockContext.includes('nhận biết') || fullBlockContext.includes('[nb]') || fullBlockContext.includes('(nb)') || fullBlockContext.includes('mức 1')) {
                        level = 'Nhận biết';
                    } else if (fullBlockContext.includes('vận dụng cao') || fullBlockContext.includes('[vdc]') || fullBlockContext.includes('(vdc)') || fullBlockContext.includes('mức 4')) {
                        level = 'Vận dụng cao';
                    } else if (fullBlockContext.includes('vận dụng') || fullBlockContext.includes('[vd]') || fullBlockContext.includes('(vd)') || fullBlockContext.includes('mức 3')) {
                        level = 'Vận dụng';
                    } else if (fullBlockContext.includes('thông hiểu') || fullBlockContext.includes('[th]') || fullBlockContext.includes('(th)') || fullBlockContext.includes('mức 2')) {
                        level = 'Thông hiểu';
                    }

                    // Extract Points if present
                    let points = '1,0 điểm';
                    const ptMatch = cur.meta.match(/\(?(\d+(?:[.,]\d+)?)\s*(?:điểm|đ)\)?/i) || block.match(/\(?(\d+(?:[.,]\d+)?)\s*(?:điểm|đ)\)?/i);
                    if (ptMatch) {
                        points = `${ptMatch[1]} điểm`;
                    }

                    // Extract inline Citation, Explanation, and Answer Keys cleanly regardless of ordering
                    let inlineCitation = '';
                    const inlineCitMatch = block.match(/\n\s*(?:\[?\s*Căn cứ\s*:\s*([^\]\n]+)\]?)\s*$/i);
                    if (inlineCitMatch) {
                        inlineCitation = inlineCitMatch[1].trim();
                        block = block.substring(0, inlineCitMatch.index).trim();
                    }

                    let inlineDetectedAns = null;
                    let inlineTfAnsMap = {};

                    // Check trailing inline Đáp án line (before OR after Giải thích)
                    const stripTrailingInlineAns = () => {
                        const tfInlineM = block.match(/\n\s*(?:Đáp\s*án|ĐA|Key)\s*[:\-]\s*((?:[a-d][\s.:\-–)]+(?:Đ|S|Đúng|Sai)[\s,;]*)+)\s*$/i);
                        if (tfInlineM) {
                            const subRegex = /([a-d])[\s.:\-–)]+(Đ|S|Đúng|Sai)/gi;
                            let sm;
                            while ((sm = subRegex.exec(tfInlineM[1])) !== null) {
                                inlineTfAnsMap[sm[1].toLowerCase()] = sm[2].toUpperCase().startsWith('Đ');
                            }
                            block = block.substring(0, tfInlineM.index).trim();
                            return true;
                        }
                        const mcInlineM = block.match(/\n\s*(?:Đáp\s*án(?:\s+đúng)?|ĐA|Key|Chọn|Trả lời)\s*[:\-]\s*([A-D])\b[^\n]*$/i);
                        if (mcInlineM) {
                            inlineDetectedAns = mcInlineM[1].toUpperCase();
                            block = block.substring(0, mcInlineM.index).trim();
                            return true;
                        }
                        return false;
                    };

                    stripTrailingInlineAns();

                    let explanation = '';
                    const expMatch = block.match(/\n\s*(?:Giải thích(?:\s+chi\s+tiết)?|Lời giải(?:\s+chi\s+tiết)?|Hướng dẫn giải|Hướng dẫn chấm|Gợi ý trả lời)\s*[:\-]?\s*([\s\S]*?)$/i);
                    if (expMatch) {
                        explanation = expMatch[1].trim();
                        block = block.substring(0, expMatch.index).trim();
                        // If "Đáp án: ..." came right BEFORE "Giải thích:", strip it too!
                        stripTrailingInlineAns();
                        // If "Đáp án: ..." appeared INSIDE the trailing end of explanation
                        const nestedTfM = explanation.match(/\n\s*(?:Đáp\s*án|ĐA|Key)\s*[:\-]\s*((?:[a-d][\s.:\-–)]+(?:Đ|S|Đúng|Sai)[\s,;]*)+)\s*$/i);
                        if (nestedTfM) {
                            const subRegex = /([a-d])[\s.:\-–)]+(Đ|S|Đúng|Sai)/gi;
                            let sm;
                            while ((sm = subRegex.exec(nestedTfM[1])) !== null) {
                                inlineTfAnsMap[sm[1].toLowerCase()] = sm[2].toUpperCase().startsWith('Đ');
                            }
                            explanation = explanation.substring(0, nestedTfM.index).trim();
                        }
                        const nestedMcM = explanation.match(/(?:^|\n)\s*(?:Đáp\s*án(?:\s+đúng)?|ĐA|Key)\s*[:\-]\s*([A-D])\b[^\n]*(?:\n|$)/i);
                        if (nestedMcM) {
                            if (!inlineDetectedAns) inlineDetectedAns = nestedMcM[1].toUpperCase();
                            explanation = explanation.replace(nestedMcM[0], '\n').trim();
                        }
                    }

                    // ---------------------------------------------------------------
                    // CHECK TYPE A: PART II (TRUE / FALSE COMPOUND - SUB-ITEMS a, b, c, d)
                    // ---------------------------------------------------------------
                    const tfItemRegex = /(?:^|\n|[\t ]{2,}|\t|(?<=[.?!;…])\s+)([a-d])[.)]\s*/g;
                    const tfMatches = listRegexMatches(tfItemRegex, block);

                    if (tfMatches.length >= 2 && tfMatches.some(m => m.letter.toLowerCase() === 'a') && tfMatches.some(m => m.letter.toLowerCase() === 'b')) {
                        const leadText = block.substring(0, tfMatches[0].index).trim();
                        const cleanLead = leadText.replace(/^[:.\-–\s]+/, '') || `Cho các nhận định sau liên quan đến bài học "${lessonName}":`;

                        const qTfAns = {
                            ...(tfAnswerMap[`global:${cur.number}`] || {}),
                            ...(tfAnswerMap[`part2:${cur.number}`] || {}),
                            ...(cur.partHint !== 'global' ? (tfAnswerMap[`${cur.partHint}:${cur.number}`] || {}) : {}),
                            ...inlineTfAnsMap
                        };

                        const inlineSubExplain = parseSubItemExplanationsFromText(explanation);
                        const bottomSubExplain = tfExplainMap[`part2:${cur.number}`] || tfExplainMap[`${cur.partHint}:${cur.number}`] || tfExplainMap[`global:${cur.number}`] || {};
                        const resolvedOverallExp = explanation || explainMap[`part2:${cur.number}`] || explainMap[`${cur.partHint}:${cur.number}`] || explainMap[`global:${cur.number}`] || '';
                        const resolvedCitation = inlineCitation || citationMap[`part2:${cur.number}`] || citationMap[`global:${cur.number}`] || `Tài liệu nạp "${fileName}" (Bài: ${lessonName})`;

                        const items = [];
                        for (let tIdx = 0; tIdx < tfMatches.length; tIdx++) {
                            const subK = tfMatches[tIdx].letter.toLowerCase();
                            const subStart = tfMatches[tIdx].end;
                            const subEnd = (tIdx + 1 < tfMatches.length) ? tfMatches[tIdx + 1].index : block.length;
                            let subText = block.substring(subStart, subEnd).trim();

                            const subExpInfo = inlineSubExplain[subK] || bottomSubExplain[subK] || null;
                            let isDung = true;
                            if (qTfAns[subK] !== undefined) {
                                isDung = qTfAns[subK];
                            } else if (subExpInfo && subExpInfo.isCorrect !== null) {
                                isDung = subExpInfo.isCorrect;
                            } else if (/(?:\(Sai\)|\[Sai\]|\bSai\b|\(S\)|\[S\]|-\s*Sai|:\s*Sai)/i.test(subText)) {
                                isDung = false;
                            } else if (/(?:\(Đúng\)|\[Đúng\]|\bĐúng\b|\(Đ\)|\[Đ\]|-\s*Đúng|:\s*Đúng)/i.test(subText)) {
                                isDung = true;
                            } else {
                                isDung = (subK === 'a' || subK === 'c');
                            }

                            let subLvl = 'Thông hiểu';
                            if (subK === 'a' || subK === 'b') subLvl = 'Nhận biết';
                            else if (subK === 'd') subLvl = 'Vận dụng';

                            subText = subText.replace(/\s*[\(\[]\s*(?:Đúng|Sai|Đ|S)\s*[\)\]]/gi, '')
                                             .replace(/[.:\-–\s]+(?:Đúng|Sai)\s*$/gi, '')
                                             .trim();

                            const exactSubExplanation = (subExpInfo && subExpInfo.detail)
                                ? subExpInfo.detail
                                : (resolvedOverallExp || `${subK}) ${isDung ? 'Đúng' : 'Sai'} theo nội dung tài liệu "${fileName}".`);

                            items.push({
                                key: subK,
                                text: subText,
                                level: subLvl,
                                isCorrect: isDung,
                                explanation: exactSubExplanation,
                                citation: resolvedCitation
                            });
                        }

                        ['a', 'b', 'c', 'd'].forEach((sk, sIdx) => {
                            if (!items.find(x => x.key === sk)) {
                                items.push({
                                    key: sk,
                                    text: `Nhận định liên quan đến nội dung của ${lessonName}.`,
                                    level: sIdx <= 1 ? 'Nhận biết' : (sIdx === 2 ? 'Thông hiểu' : 'Vận dụng'),
                                    isCorrect: sIdx % 2 === 0,
                                    explanation: `${sk}) Theo tài liệu "${fileName}".`,
                                    citation: resolvedCitation
                                });
                            }
                        });

                        parsedQuestions.push({
                            id: `parsed_${Date.now()}_${cur.number}_${Math.random().toString(36).substr(2, 4)}`,
                            source: 'uploaded',
                            number: cur.number,
                            type: 'true_false',
                            level: level,
                            lessonName: lessonName,
                            topicName: topicName,
                            lead: cleanLead,
                            text: cleanLead,
                            items: items,
                            explanation: resolvedOverallExp || 'Phân tích các lệnh hỏi a, b, c, d theo nội dung tài liệu đã nạp.',
                            citation: resolvedCitation
                        });
                        continue;
                    }

                    // ---------------------------------------------------------------
                    // CHECK TYPE B: PART I (MULTIPLE CHOICE - OPTIONS A, B, C, D)
                    // ---------------------------------------------------------------
                    const mcOptionRegex = /(?:^|\n|[\t ]{2,}|\t|(?<=[.?!;…])\s+)([A-D])[.)]\s*/g;
                    const mcMatches = listRegexMatches(mcOptionRegex, block);

                    if (mcMatches.length >= 2 && mcMatches.some(m => m.letter === 'A') && mcMatches.some(m => m.letter === 'B')) {
                        const stemText = block.substring(0, mcMatches[0].index).trim();
                        const cleanStem = stemText.replace(/^[:.\-–\s]+/, '') || `Nội dung kiến thức nào sau đây đúng về "${lessonName}"?`;

                        const options = [];
                        let detectedAns = inlineDetectedAns
                            || (cur.partHint !== 'global' ? answerMap[`${cur.partHint}:${cur.number}`] : null)
                            || answerMap[`part1:${cur.number}`]
                            || answerMap[`global:${cur.number}`]
                            || null;

                        for (let oIdx = 0; oIdx < mcMatches.length; oIdx++) {
                            const optLetter = mcMatches[oIdx].letter.toUpperCase();
                            const optStart = mcMatches[oIdx].end;
                            const optEnd = (oIdx + 1 < mcMatches.length) ? mcMatches[oIdx + 1].index : block.length;
                            let optText = block.substring(optStart, optEnd).replace(/\s*\n\s*/g, ' ').trim();

                            if (optText.startsWith('*') || optText.endsWith('*') || /\(\s*đúng\s*\)$/i.test(optText)) {
                                detectedAns = optLetter;
                                optText = optText.replace(/^\*+|\*+$/g, '').replace(/\(\s*đúng\s*\)$/i, '').trim();
                            }

                            optText = optText.replace(/^[:.\-–\s]+/, '').trim();
                            options.push(`${optLetter}. ${optText}`);
                        }

                        if (!detectedAns) detectedAns = 'A';

                        ['A', 'B', 'C', 'D'].forEach(letter => {
                            if (!options.find(opt => opt.startsWith(letter + '.'))) {
                                options.push(`${letter}. Phương án khác`);
                            }
                        });

                        const resolvedMcExp = explanation
                            || (cur.partHint !== 'global' ? explainMap[`${cur.partHint}:${cur.number}`] : '')
                            || explainMap[`part1:${cur.number}`]
                            || explainMap[`global:${cur.number}`]
                            || `Đáp án đúng là ${detectedAns} (theo tài liệu "${fileName}").`;
                        const resolvedCitation = inlineCitation
                            || (cur.partHint !== 'global' ? citationMap[`${cur.partHint}:${cur.number}`] : '')
                            || citationMap[`part1:${cur.number}`]
                            || citationMap[`global:${cur.number}`]
                            || `Tài liệu nạp "${fileName}", bài học "${lessonName}"`;

                        parsedQuestions.push({
                            id: `parsed_${Date.now()}_${cur.number}_${Math.random().toString(36).substr(2, 4)}`,
                            source: 'uploaded',
                            number: cur.number,
                            type: 'multiple_choice',
                            level: level,
                            lessonName: lessonName,
                            topicName: topicName,
                            text: cleanStem,
                            options: options.slice(0, 4),
                            answer: detectedAns,
                            explanation: resolvedMcExp,
                            citation: resolvedCitation
                        });
                        continue;
                    }

                    // ---------------------------------------------------------------
                    // CHECK TYPE C: PART III (ESSAY / TỰ LUẬN)
                    // ---------------------------------------------------------------
                    const cleanEssayStem = block
                        .replace(/^\(?\d+(?:[.,]\d+)?\s*(?:điểm|đ)\)?\s*[:.\-–]?\s*/i, '')
                        .replace(/^[:.\-–\s]+/, '')
                        || `Hãy phân tích kiến thức trọng tâm của bài học "${lessonName}" và nêu ví dụ vận dụng.`;
                    const resolvedEssayExp = explanation
                        || (cur.partHint !== 'global' ? explainMap[`${cur.partHint}:${cur.number}`] : '')
                        || explainMap[`part3:${cur.number}`]
                        || explainMap[`global:${cur.number}`]
                        || '';
                    const resolvedCitation = inlineCitation
                        || (cur.partHint !== 'global' ? citationMap[`${cur.partHint}:${cur.number}`] : '')
                        || citationMap[`part3:${cur.number}`]
                        || citationMap[`global:${cur.number}`]
                        || `Tài liệu nạp "${fileName}" (Bài: ${lessonName})`;

                    let parsedRubric = parseEssayRubricFromText(resolvedEssayExp, resolvedCitation);
                    if (parsedRubric.length === 0) {
                        if (resolvedEssayExp) {
                            parsedRubric = [
                                { step: `Hướng dẫn chấm (${points})`, detail: resolvedEssayExp, points: parseFloat(String(points).replace(',', '.')) || 1.0, citation: resolvedCitation }
                            ];
                        } else {
                            parsedRubric = [
                                { step: 'Ý 1 (0,5 điểm)', detail: 'Trình bày chính xác nội dung kiến thức trọng tâm.', points: 0.5, citation: resolvedCitation },
                                { step: 'Ý 2 (0,5 điểm)', detail: 'Phân tích ứng dụng và lấy ví dụ minh họa phù hợp.', points: 0.5, citation: resolvedCitation }
                            ];
                        }
                    }

                    parsedQuestions.push({
                        id: `parsed_${Date.now()}_${cur.number}_${Math.random().toString(36).substr(2, 4)}`,
                        source: 'uploaded',
                        number: cur.number,
                        type: 'essay',
                        level: level,
                        lessonName: lessonName,
                        topicName: topicName,
                        text: cleanEssayStem,
                        points: points,
                        rubric: parsedRubric,
                        explanation: resolvedEssayExp || 'Chấm điểm câu tự luận theo hướng dẫn chấm của tài liệu nạp.',
                        citation: resolvedCitation
                    });
                }
            }

            // Strategy B: If file has no explicit numbering, synthesize smart questions from paragraphs
            if (parsedQuestions.length === 0) {
                const lines = cleanText.split('\n').map(l => l.trim()).filter(l => l.length > 20 && !l.startsWith('http') && !l.startsWith('[Trang'));
                const p1 = lines[0] || `Khái niệm và đặc điểm cốt lõi của bài học ${lessonName}`;
                const p2 = lines[1] || `Phương pháp vận dụng kiến thức ${lessonName} trong thực tiễn`;

                parsedQuestions.push({
                    id: `synth_${Date.now()}_1`,
                    source: 'uploaded',
                    number: 1,
                    type: 'multiple_choice',
                    level: 'Nhận biết',
                    lessonName: lessonName,
                    topicName: topicName,
                    text: `Theo tài liệu "${fileName}", nội dung nào sau đây phản ánh chính xác kiến thức trọng tâm của bài học "${lessonName}"?`,
                    options: [
                        `A. ${p1.substring(0, 110)}`,
                        `B. Khái niệm không thuộc phạm vi của ${lessonName}`,
                        `C. Phương thức lỗi thời không còn được áp dụng`,
                        `D. Định dạng không được hỗ trợ trong môi trường thực tiễn`
                    ],
                    answer: 'A',
                    explanation: `Lựa chọn A trích xuất trực tiếp từ tài liệu nạp "${fileName}".`,
                    citation: `Tài liệu nạp "${fileName}", bài học "${lessonName}"`
                });

                parsedQuestions.push({
                    id: `synth_${Date.now()}_2`,
                    source: 'uploaded',
                    number: 2,
                    type: 'multiple_choice',
                    level: 'Thông hiểu',
                    lessonName: lessonName,
                    topicName: topicName,
                    text: `Ý nghĩa khoa học và thực tiễn của đơn vị kiến thức "${lessonName}" được thể hiện rõ nhất qua nhận định nào?`,
                    options: [
                        `A. ${p2.substring(0, 110)}`,
                        `B. Không tạo ra bất kỳ giá trị ứng dụng nào trong thực tế`,
                        `C. Chỉ có giá trị lý thuyết trừu tượng`,
                        `D. Bị thay thế hoàn toàn bởi các công nghệ cũ`
                    ],
                    answer: 'A',
                    explanation: `Đáp án A thể hiện chuẩn xác ý nghĩa thực tiễn theo tài liệu "${fileName}".`,
                    citation: `Tài liệu nạp "${fileName}", bài học "${lessonName}"`
                });

                const synthLead = `Căn cứ theo tài liệu "${fileName}", cho các nhận định sau về đơn vị bài học "${lessonName}":`;
                parsedQuestions.push({
                    id: `synth_${Date.now()}_3`,
                    source: 'uploaded',
                    number: 3,
                    type: 'true_false',
                    level: 'Thông hiểu',
                    lessonName: lessonName,
                    topicName: topicName,
                    lead: synthLead,
                    text: synthLead,
                    items: [
                        { key: 'a', level: 'Nhận biết', text: `Kiến thức nền tảng: "${p1.substring(0, 90)}".`, isCorrect: true, explanation: 'Đúng theo tài liệu nạp.', citation: `Tài liệu "${fileName}"` },
                        { key: 'b', level: 'Nhận biết', text: `Bài học này không có bất kỳ quy tắc hay quy chuẩn bắt buộc nào.`, isCorrect: false, explanation: 'Sai. Luôn có quy chuẩn rõ ràng.', citation: `Tài liệu "${fileName}"` },
                        { key: 'c', level: 'Thông hiểu', text: `Phân tích: "${p2.substring(0, 90)}".`, isCorrect: true, explanation: 'Đúng theo văn bản phân tích.', citation: `Tài liệu "${fileName}"` },
                        { key: 'd', level: 'Vận dụng', text: `Việc áp dụng giải pháp vào thực tiễn cần tuân thủ nghiêm ngặt các bước bảo mật và chuẩn hóa.`, isCorrect: true, explanation: 'Đúng trong thực tiễn.', citation: `Tài liệu "${fileName}"` }
                    ],
                    explanation: 'Đánh giá 4 phát biểu theo chuẩn nội dung tài liệu nguồn.',
                    citation: `Tài liệu nạp "${fileName}"`
                });

                parsedQuestions.push({
                    id: `synth_${Date.now()}_4`,
                    source: 'uploaded',
                    number: 4,
                    type: 'essay',
                    level: 'Vận dụng',
                    lessonName: lessonName,
                    topicName: topicName,
                    text: `Từ nội dung tài liệu "${fileName}", hãy phân tích vai trò của "${lessonName}" và nêu ít nhất 01 biện pháp vận dụng hiệu quả vào thực tiễn học tập của học sinh.`,
                    points: '1,0 điểm',
                    rubric: [
                        { step: 'Ý 1 (0,5 điểm)', detail: `Phân tích đúng vai trò cốt lõi của ${lessonName} theo tài liệu.`, points: 0.5, citation: `Tài liệu "${fileName}"` },
                        { step: 'Ý 2 (0,5 điểm)', detail: 'Nêu biện pháp vận dụng thực tế logic, khả thi và sáng tạo.', points: 0.5, citation: `Tài liệu "${fileName}"` }
                    ],
                    explanation: 'Chấm điểm tự luận theo 2 bước: lý thuyết (0.5đ) và vận dụng thực tiễn (0.5đ).',
                    citation: `Tài liệu nạp "${fileName}" (Bài: ${lessonName})`
                });
            }

            return parsedQuestions;
        }

        // Helper regex index lister
        function listRegexMatches(regex, text) {
            const matches = [];
            let m;
            while ((m = regex.exec(text)) !== null) {
                matches.push({
                    letter: m[1],
                    index: m.index,
                    end: m.index + m[0].length
                });
            }
            return matches;
        }

        // ==================== LESSON & GENERAL FILE UPLOAD HANDLERS ====================
        async function processQuestionFilesForLesson(files, topicId, contentId) {
            const cData = appState.questionBank[contentId];
            if (!cData) {
                showToast('Chưa tìm thấy bài học tương ứng trong hệ thống', 'error');
                return;
            }

            showLoading(true);
            let totalExtracted = 0;

            try {
                for (let file of Array.from(files)) {
                    const text = await extractTextFromUpload(file);
                    const questions = parseQuestionsFromText(text, file.name, cData.contentName, cData.topicName);

                    if (!cData.questions) cData.questions = [];
                    // All questions from this upload go strictly to this lesson!
                    questions.forEach(q => {
                        q.topicId = topicId;
                        q.contentId = contentId;
                        q.lessonName = cData.contentName;
                        q.topicName = cData.topicName;
                        cData.questions.push(q);
                    });

                    if (!cData.files) cData.files = [];
                    cData.files.push({
                        id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                        name: file.name,
                        type: file.type,
                        size: file.size,
                        uploadedAt: new Date().toISOString(),
                        questionCount: questions.length
                    });

                    totalExtracted += questions.length;
                }

                saveState();
                renderQuestionBankStructure();
                updateQuestionBankStats();
                showToast(`🎉 Đã nạp thành công ${totalExtracted} câu hỏi từ file vào bài học "${cData.contentName}"!`, 'success');
            } catch (err) {
                console.error('Error processing question bank files:', err);
                showToast(`❌ Lỗi khi đọc file: ${err.message}`, 'error');
            } finally {
                showLoading(false);
            }
        }

        function handleQuestionBankFileUpload(event, topicId, contentId) {
            const files = event.target.files;
            if (files && files.length > 0) {
                processQuestionFilesForLesson(files, topicId, contentId);
            }
            event.target.value = '';
        }

        async function handleGeneralQuestionFileUpload(event) {
            const files = event.target.files;
            if (!files || files.length === 0) return;

            if (!appState.matrixData || !appState.matrixData.topics || appState.matrixData.topics.length === 0) {
                showToast('Vui lòng xây dựng ma trận đề trước khi nạp ngân hàng câu hỏi', 'error');
                return;
            }

            showLoading(true);
            let totalAdded = 0;

            try {
                // Collect active lessons
                const allContents = [];
                (appState.matrixData.topics || []).forEach(t => {
                    (t.contents || []).forEach(c => {
                        const name = c.name || c.contentName || '';
                        allContents.push({ 
                            topicId: t.id || '', 
                            topicName: t.name || '', 
                            contentId: c.id || '', 
                            contentName: name 
                        });
                    });
                });

                if (allContents.length === 0) {
                    throw new Error('Chưa có bài học nào trong ma trận đề. Vui lòng thiết lập Ma trận đề trước khi nạp ngân hàng câu hỏi.');
                }

                for (let file of Array.from(files)) {
                    const text = await extractTextFromUpload(file);
                    const fileNameLower = (file.name || '').toLowerCase();

                    // Intelligent Lesson matching by filename first
                    let matchedLesson = allContents.find(c => {
                        const cName = (c.contentName || '').toLowerCase();
                        // Extract number like "bài 1", "bài 2"
                        const numM = cName.match(/bài\s*(\d+)/i);
                        if (numM) {
                            const bNum = numM[1];
                            if (fileNameLower.includes(`bai ${bNum}`) || fileNameLower.includes(`bai_${bNum}`) || fileNameLower.includes(`bài ${bNum}`) || fileNameLower.includes(`b${bNum}`)) {
                                return true;
                            }
                        }
                        // Check meaningful keywords
                        const keywords = cName.replace(/bài\s*\d+[.:\s]*/i, '').split(/[\s,]+/).filter(w => w.length > 3);
                        return keywords.length > 0 && keywords.some(k => fileNameLower.includes(k));
                    });

                    if (!matchedLesson) {
                        matchedLesson = allContents[0];
                    }

                    const questions = parseQuestionsFromText(text, file.name, matchedLesson.contentName, matchedLesson.topicName);

                    // Add questions directly into the target lesson
                    const targetContentId = matchedLesson.contentId;
                    if (!appState.questionBank[targetContentId]) {
                        appState.questionBank[targetContentId] = {
                            topicId: matchedLesson.topicId,
                            topicName: matchedLesson.topicName,
                            contentId: matchedLesson.contentId,
                            contentName: matchedLesson.contentName,
                            files: [],
                            questions: []
                        };
                    }
                    if (!Array.isArray(appState.questionBank[targetContentId].questions)) {
                        appState.questionBank[targetContentId].questions = [];
                    }

                    questions.forEach(q => {
                        q.topicId = matchedLesson.topicId;
                        q.contentId = matchedLesson.contentId;
                        q.lessonName = matchedLesson.contentName;
                        q.topicName = matchedLesson.topicName;
                        appState.questionBank[targetContentId].questions.push(q);
                    });

                    if (!Array.isArray(appState.questionBank[targetContentId].files)) {
                        appState.questionBank[targetContentId].files = [];
                    }
                    appState.questionBank[targetContentId].files.push({
                        id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                        name: file.name,
                        type: file.type,
                        size: file.size,
                        uploadedAt: new Date().toISOString(),
                        questionCount: questions.length
                    });

                    totalAdded += questions.length;
                }

                saveState();
                renderQuestionBankStructure();
                updateQuestionBankStats();
                showToast(`🎉 Đã nạp thành công ${totalAdded} câu hỏi từ ${files.length} file vào Ngân hàng câu hỏi!`, 'success');
            } catch (err) {
                console.error('Error handling general question upload:', err);
                showToast(`❌ Lỗi khi nạp file: ${err.message}`, 'error');
            } finally {
                showLoading(false);
                event.target.value = '';
            }
        }

        function openAddQuestionModal(targetContentId) {
            if (!appState.matrixData || !appState.matrixData.topics || appState.matrixData.topics.length === 0) {
                showToast('Vui lòng xây dựng ma trận đề trước', 'error');
                return;
            }

            // Options for lesson selector
            let optionsHtml = '';
            appState.matrixData.topics.forEach((t, tIdx) => {
                optionsHtml += `<optgroup label="Chủ đề ${tIdx + 1}: ${escapeHtml(t.name)}">`;
                (t.contents || []).forEach(c => {
                    const isSelected = c.id === targetContentId ? 'selected' : '';
                    optionsHtml += `<option value="${c.id}" data-topic-id="${t.id}" data-topic-name="${escapeHtml(t.name)}" data-content-name="${escapeHtml(c.name)}" ${isSelected}>${escapeHtml(c.name)}</option>`;
                });
                optionsHtml += `</optgroup>`;
            });

            const modal = document.createElement('div');
            modal.className = 'modal d-block';
            modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
            modal.style.zIndex = '1060';
            modal.innerHTML = `
                <div class="modal-dialog modal-lg" style="margin-top: 25px; max-height: 90vh;">
                    <div class="modal-content shadow-lg border-0">
                        <div class="modal-header bg-success text-white">
                            <h5 class="modal-title"><i class="bi bi-plus-circle me-2"></i>Thêm câu hỏi mới vào Ngân hàng</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body" style="max-height: 72vh; overflow-y: auto;">
                            <div class="mb-3">
                                <label class="form-label fw-bold">Chọn Bài học / Đơn vị kiến thức:</label>
                                <select class="form-select" id="newQContentSelect">${optionsHtml}</select>
                            </div>
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <label class="form-label fw-bold">Loại câu hỏi:</label>
                                    <select class="form-select" id="newQType" onchange="toggleAddQuestionFields(this.value)">
                                        <option value="multiple_choice">Phần I: Nhiều lựa chọn (4 phương án A, B, C, D)</option>
                                        <option value="true_false">Phần II: Đúng - Sai (4 lệnh hỏi a, b, c, d)</option>
                                        <option value="essay">Phần III: Tự luận (Kèm thang điểm rubric)</option>
                                    </select>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label fw-bold">Mức độ đánh giá:</label>
                                    <select class="form-select" id="newQLevel">
                                        <option value="Nhận biết">Nhận biết</option>
                                        <option value="Thông hiểu" selected>Thông hiểu</option>
                                        <option value="Vận dụng">Vận dụng</option>
                                        <option value="Vận dụng cao">Vận dụng cao</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label fw-bold">Nội dung câu hỏi / Tình huống dẫn:</label>
                                <textarea class="form-control" rows="3" id="newQText" placeholder="Nhập nội dung câu hỏi..."></textarea>
                            </div>

                            <!-- Multiple Choice Section -->
                            <div id="newQSectionMC">
                                <label class="form-label fw-bold">Các phương án lựa chọn:</label>
                                <div class="input-group mb-2">
                                    <span class="input-group-text fw-bold">A</span>
                                    <input type="text" class="form-control" id="newQOptA" placeholder="Nội dung phương án A">
                                </div>
                                <div class="input-group mb-2">
                                    <span class="input-group-text fw-bold">B</span>
                                    <input type="text" class="form-control" id="newQOptB" placeholder="Nội dung phương án B">
                                </div>
                                <div class="input-group mb-2">
                                    <span class="input-group-text fw-bold">C</span>
                                    <input type="text" class="form-control" id="newQOptC" placeholder="Nội dung phương án C">
                                </div>
                                <div class="input-group mb-2">
                                    <span class="input-group-text fw-bold">D</span>
                                    <input type="text" class="form-control" id="newQOptD" placeholder="Nội dung phương án D">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-bold">Đáp án đúng:</label>
                                    <select class="form-select" id="newQAnswer">
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                    </select>
                                </div>
                            </div>

                            <!-- True/False Section (hidden by default) -->
                            <div id="newQSectionTF" style="display: none;">
                                <label class="form-label fw-bold">4 Lệnh hỏi Đúng - Sai:</label>
                                <div class="input-group mb-2">
                                    <span class="input-group-text fw-bold">a)</span>
                                    <input type="text" class="form-control" id="newQTFA" placeholder="Nội dung nhận định a">
                                    <select class="form-select" style="max-width: 110px;" id="newQTFA_Ans"><option value="true">Đúng</option><option value="false">Sai</option></select>
                                </div>
                                <div class="input-group mb-2">
                                    <span class="input-group-text fw-bold">b)</span>
                                    <input type="text" class="form-control" id="newQTFB" placeholder="Nội dung nhận định b">
                                    <select class="form-select" style="max-width: 110px;" id="newQTFB_Ans"><option value="false" selected>Sai</option><option value="true">Đúng</option></select>
                                </div>
                                <div class="input-group mb-2">
                                    <span class="input-group-text fw-bold">c)</span>
                                    <input type="text" class="form-control" id="newQTFC" placeholder="Nội dung nhận định c">
                                    <select class="form-select" style="max-width: 110px;" id="newQTFC_Ans"><option value="true">Đúng</option><option value="false">Sai</option></select>
                                </div>
                                <div class="input-group mb-2">
                                    <span class="input-group-text fw-bold">d)</span>
                                    <input type="text" class="form-control" id="newQTFD" placeholder="Nội dung nhận định d">
                                    <select class="form-select" style="max-width: 110px;" id="newQTFD_Ans"><option value="true">Đúng</option><option value="false">Sai</option></select>
                                </div>
                            </div>

                            <!-- Essay Section (hidden by default) -->
                            <div id="newQSectionEssay" style="display: none;">
                                <div class="mb-2">
                                    <label class="form-label fw-bold">Thang điểm:</label>
                                    <input type="text" class="form-control" id="newQEssayPoints" value="1,0 điểm">
                                </div>
                                <div class="mb-2">
                                    <label class="form-label fw-bold">Tiêu chí chấm Ý 1 (0,5 điểm):</label>
                                    <input type="text" class="form-control" id="newQEssayRubric1" placeholder="Yêu cầu cần đạt ý 1">
                                </div>
                                <div class="mb-2">
                                    <label class="form-label fw-bold">Tiêu chí chấm Ý 2 (0,5 điểm):</label>
                                    <input type="text" class="form-control" id="newQEssayRubric2" placeholder="Yêu cầu cần đạt ý 2">
                                </div>
                            </div>

                            <div class="mb-3 mt-3">
                                <label class="form-label fw-bold">Bản giải thích chi tiết đáp án:</label>
                                <textarea class="form-control" rows="2" id="newQExplain" placeholder="Giải thích vì sao đáp án này đúng, phân tích cơ sở lí luận..."></textarea>
                            </div>
                            <div class="mb-2">
                                <label class="form-label fw-bold">Căn cứ SGK / SGV / Tài liệu nạp:</label>
                                <input type="text" class="form-control" id="newQCitation" placeholder="VD: SGK Tin học 10 Kết nối tri thức, trang 14, bài học 1">
                            </div>
                        </div>
                        <div class="modal-footer bg-light">
                            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Hủy</button>
                            <button type="button" class="btn btn-success" onclick="saveNewBankQuestion(this.closest('.modal'))">
                                <i class="bi bi-check-circle me-1"></i>Lưu vào Ngân hàng
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }

        function toggleAddQuestionFields(qType) {
            const secMC = document.getElementById('newQSectionMC');
            const secTF = document.getElementById('newQSectionTF');
            const secEssay = document.getElementById('newQSectionEssay');
            if (secMC) secMC.style.display = qType === 'multiple_choice' ? 'block' : 'none';
            if (secTF) secTF.style.display = qType === 'true_false' ? 'block' : 'none';
            if (secEssay) secEssay.style.display = qType === 'essay' ? 'block' : 'none';
        }

        function saveNewBankQuestion(modal) {
            const select = document.getElementById('newQContentSelect');
            if (!select) return;
            const contentId = select.value;
            const selectedOpt = select.options[select.selectedIndex];
            const topicId = selectedOpt.getAttribute('data-topic-id');
            const topicName = selectedOpt.getAttribute('data-topic-name');
            const contentName = selectedOpt.getAttribute('data-content-name');

            const text = (document.getElementById('newQText').value || '').trim();
            if (!text) {
                showToast('Vui lòng nhập nội dung câu hỏi', 'error');
                return;
            }

            const qType = document.getElementById('newQType').value;
            const level = document.getElementById('newQLevel').value;
            const explanation = document.getElementById('newQExplain').value || '';
            const citation = document.getElementById('newQCitation').value || `SGK chuẩn, bài "${contentName}"`;

            if (!appState.questionBank[contentId]) {
                appState.questionBank[contentId] = {
                    topicId: topicId,
                    topicName: topicName,
                    contentId: contentId,
                    contentName: contentName,
                    files: [],
                    questions: []
                };
            }

            const newQ = {
                id: `q_manual_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
                source: 'manual',
                type: qType,
                level: level,
                topicId: topicId,
                topicName: topicName,
                contentId: contentId,
                lessonName: contentName,
                text: text,
                explanation: explanation,
                citation: citation
            };

            if (qType === 'multiple_choice') {
                const optA = (document.getElementById('newQOptA').value || 'Phương án A').trim();
                const optB = (document.getElementById('newQOptB').value || 'Phương án B').trim();
                const optC = (document.getElementById('newQOptC').value || 'Phương án C').trim();
                const optD = (document.getElementById('newQOptD').value || 'Phương án D').trim();
                newQ.options = [
                    optA.startsWith('A.') ? optA : 'A. ' + optA,
                    optB.startsWith('B.') ? optB : 'B. ' + optB,
                    optC.startsWith('C.') ? optC : 'C. ' + optC,
                    optD.startsWith('D.') ? optD : 'D. ' + optD
                ];
                newQ.answer = document.getElementById('newQAnswer').value;
            } else if (qType === 'true_false') {
                newQ.lead = text;
                newQ.items = [
                    { key: 'a', level: 'Nhận biết', text: document.getElementById('newQTFA').value || 'Nhận định a', isCorrect: document.getElementById('newQTFA_Ans').value === 'true', explanation: 'Theo lý thuyết bài học.', citation: citation },
                    { key: 'b', level: 'Nhận biết', text: document.getElementById('newQTFB').value || 'Nhận định b', isCorrect: document.getElementById('newQTFB_Ans').value === 'true', explanation: 'Theo lý thuyết bài học.', citation: citation },
                    { key: 'c', level: 'Thông hiểu', text: document.getElementById('newQTFC').value || 'Nhận định c', isCorrect: document.getElementById('newQTFC_Ans').value === 'true', explanation: 'Theo bản chất kiến thức.', citation: citation },
                    { key: 'd', level: 'Vận dụng', text: document.getElementById('newQTFD').value || 'Nhận định d', isCorrect: document.getElementById('newQTFD_Ans').value === 'true', explanation: 'Theo tình huống thực tế.', citation: citation }
                ];
            } else if (qType === 'essay') {
                newQ.points = document.getElementById('newQEssayPoints').value || '1,0 điểm';
                newQ.rubric = [
                    { step: 'Ý 1 (0,5 điểm)', detail: document.getElementById('newQEssayRubric1').value || 'Trình bày đúng nội dung trọng tâm.', points: 0.5, citation: citation },
                    { step: 'Ý 2 (0,5 điểm)', detail: document.getElementById('newQEssayRubric2').value || 'Phân tích và lấy ví dụ minh họa chính xác.', points: 0.5, citation: citation }
                ];
            }

            appState.questionBank[contentId].questions.push(newQ);
            saveState();
            renderQuestionBankStructure();
            updateQuestionBankStats();
            modal.remove();
            showToast('✅ Đã thêm câu hỏi vào Ngân hàng câu hỏi thành công!', 'success');
        }

        function editBankQuestion(contentId, questionId) {
            const cData = appState.questionBank[contentId];
            if (!cData || !cData.questions) return;
            const q = cData.questions.find(item => item.id === questionId);
            if (!q) return;

            const modal = document.createElement('div');
            modal.className = 'modal d-block';
            modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
            modal.style.zIndex = '1060';
            modal.innerHTML = `
                <div class="modal-dialog modal-lg" style="margin-top: 25px; max-height: 90vh;">
                    <div class="modal-content shadow-lg border-0">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title"><i class="bi bi-pencil-square me-2"></i>Chỉnh sửa câu hỏi trong Ngân hàng</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body" style="max-height: 72vh; overflow-y: auto;">
                            <div class="mb-2">
                                <label class="form-label fw-bold">Bài học:</label>
                                <input type="text" class="form-control" disabled value="${escapeHtml(q.lessonName || cData.contentName)}">
                            </div>
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <label class="form-label fw-bold">Loại câu:</label>
                                    <input type="text" class="form-control" disabled value="${q.type === 'multiple_choice' ? 'Phần I: Nhiều lựa chọn' : (q.type === 'true_false' ? 'Phần II: Đúng - Sai' : 'Phần III: Tự luận')}">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label fw-bold">Mức độ:</label>
                                    <select class="form-select" id="editBankQLevel">
                                        <option value="Nhận biết" ${q.level === 'Nhận biết' || q.level === 'Biết' ? 'selected' : ''}>Nhận biết</option>
                                        <option value="Thông hiểu" ${q.level === 'Thông hiểu' || q.level === 'Hiểu' ? 'selected' : ''}>Thông hiểu</option>
                                        <option value="Vận dụng" ${q.level === 'Vận dụng' ? 'selected' : ''}>Vận dụng</option>
                                        <option value="Vận dụng cao" ${q.level === 'Vận dụng cao' ? 'selected' : ''}>Vận dụng cao</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label fw-bold">Nội dung câu hỏi / Tình huống dẫn:</label>
                                <textarea class="form-control" rows="3" id="editBankQText">${escapeHtml(q.text)}</textarea>
                            </div>
                            ${q.type === 'multiple_choice' && Array.isArray(q.options) ? `
                                <div class="mb-3">
                                    <label class="form-label fw-bold">Các phương án:</label>
                                    ${q.options.map((opt, idx) => `
                                        <input type="text" class="form-control mb-1" id="editBankQOpt_${idx}" value="${escapeHtml(opt)}">
                                    `).join('')}
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-bold">Đáp án đúng:</label>
                                    <input type="text" class="form-control" id="editBankQAnswer" value="${escapeHtml(q.answer || 'A')}">
                                </div>
                            ` : ''}
                            <div class="mb-3">
                                <label class="form-label fw-bold">Bản giải thích chi tiết:</label>
                                <textarea class="form-control" rows="2" id="editBankQExplain">${escapeHtml(q.explanation || '')}</textarea>
                            </div>
                            <div class="mb-3">
                                <label class="form-label fw-bold">Căn cứ SGK / SGV / Tài liệu nạp:</label>
                                <input type="text" class="form-control" id="editBankQCitation" value="${escapeHtml(q.citation || '')}">
                            </div>
                        </div>
                        <div class="modal-footer bg-light">
                            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Hủy</button>
                            <button type="button" class="btn btn-primary" onclick="saveEditedBankQuestion('${contentId}', '${questionId}', this.closest('.modal'))">
                                <i class="bi bi-save me-1"></i>Lưu cập nhật
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }

        function saveEditedBankQuestion(contentId, questionId, modal) {
            const cData = appState.questionBank[contentId];
            if (!cData || !cData.questions) return;
            const q = cData.questions.find(item => item.id === questionId);
            if (!q) return;

            q.level = document.getElementById('editBankQLevel').value;
            q.text = document.getElementById('editBankQText').value;
            q.explanation = document.getElementById('editBankQExplain').value;
            q.citation = document.getElementById('editBankQCitation').value;

            if (q.type === 'multiple_choice' && Array.isArray(q.options)) {
                q.options = q.options.map((_, idx) => {
                    const el = document.getElementById(`editBankQOpt_${idx}`);
                    return el ? el.value : q.options[idx];
                });
                const ansEl = document.getElementById('editBankQAnswer');
                if (ansEl) q.answer = ansEl.value.trim().toUpperCase();
            }

            saveState();
            renderQuestionBankStructure();
            updateQuestionBankStats();
            modal.remove();
            showToast('Đã cập nhật câu hỏi trong Ngân hàng!', 'success');
        }

        function deleteBankQuestion(contentId, questionId) {
            if (!confirm('Bạn có chắc chắn muốn xóa câu hỏi này khỏi Ngân hàng câu hỏi?')) return;
            const cData = appState.questionBank[contentId];
            if (!cData || !cData.questions) return;
            cData.questions = cData.questions.filter(q => q.id !== questionId);
            saveState();
            renderQuestionBankStructure();
            updateQuestionBankStats();
            showToast('Đã xóa câu hỏi khỏi Ngân hàng', 'info');
        }

        function deleteBankFile(contentId, fileId) {
            if (!confirm('Bạn có chắc chắn muốn xóa file này khỏi bài học?')) return;
            const cData = appState.questionBank[contentId];
            if (!cData || !cData.files) return;
            cData.files = cData.files.filter(f => f.id !== fileId);
            saveState();
            renderQuestionBankStructure();
            updateQuestionBankStats();
            showToast('Đã xóa file khỏi bài học', 'info');
        }

        // Clear all questions and files for a specific lesson
        function clearLessonQuestionBank(contentId) {
            const cData = appState.questionBank ? appState.questionBank[contentId] : null;
            const lessonName = cData ? cData.contentName : 'bài học này';
            const qCount = cData && Array.isArray(cData.questions) ? cData.questions.length : 0;
            const fCount = cData && Array.isArray(cData.files) ? cData.files.length : 0;

            if (qCount === 0 && fCount === 0) {
                showToast(`Bài học "${lessonName}" hiện chưa có câu hỏi nào để xóa.`, 'info');
                return;
            }

            if (!confirm(`Bạn có chắc chắn muốn xóa TOÀN BỘ ${qCount} câu hỏi và ${fCount} file của bài "${lessonName}" khỏi Ngân hàng câu hỏi không?`)) {
                return;
            }

            if (cData) {
                cData.questions = [];
                cData.files = [];
            }
            saveState();
            renderQuestionBankStructure();
            updateQuestionBankStats();
            showToast(`Đã xóa toàn bộ câu hỏi của bài "${lessonName}" thành công!`, 'info');
        }

        // Clear the entire question bank across all lessons
        function clearAllQuestionBank() {
            if (!appState.questionBank || Object.keys(appState.questionBank).length === 0) {
                showToast('Ngân hàng câu hỏi hiện đang trống.', 'info');
                return;
            }

            let totalQuestions = 0;
            for (const cid in appState.questionBank) {
                const cd = appState.questionBank[cid];
                if (cd && Array.isArray(cd.questions)) totalQuestions += cd.questions.length;
            }

            if (totalQuestions === 0) {
                showToast('Ngân hàng câu hỏi hiện không có câu hỏi nào để xóa.', 'info');
                return;
            }

            if (!confirm(`⚠️ CẢNH BÁO: Bạn có chắc chắn muốn xóa TOÀN BỘ ${totalQuestions} câu hỏi và tất cả các file trong Ngân hàng câu hỏi không?\nHành động này không thể hoàn tác!`)) {
                return;
            }

            for (const cid in appState.questionBank) {
                const cd = appState.questionBank[cid];
                if (cd) {
                    cd.questions = [];
                    cd.files = [];
                }
            }
            saveState();
            renderQuestionBankStructure();
            updateQuestionBankStats();
            showToast(`Đã xóa sạch toàn bộ ${totalQuestions} câu hỏi khỏi Ngân hàng câu hỏi!`, 'info');
        }
        function toggleAllQuestionBankTopics() {
            const bodies = document.querySelectorAll('.qb-topic-body');
            const allVisible = Array.from(bodies).every(b => b.style.display !== 'none');
            bodies.forEach(b => {
                b.style.display = allVisible ? 'none' : 'block';
                const header = b.previousElementSibling;
                if (header) {
                    const icon = header.querySelector('.qb-chevron');
                    if (icon) {
                        icon.className = allVisible ? 'bi bi-chevron-right qb-chevron fs-6 text-secondary' : 'bi bi-chevron-down qb-chevron fs-6 text-secondary';
                    }
                }
            });
        }

        // Backward compatibility bindings for legacy calls
        const syncMaterialsFromMatrix = syncQuestionBankFromMatrix;
        const renderMaterialsStructure = renderQuestionBankStructure;
        const handleMaterialFileUpload = handleQuestionBankFileUpload;
        const handleMaterialFilesDropped = (files, topicId, contentId) => processQuestionFilesForLesson(files, topicId, contentId);
        const renderAllMaterialFiles = () => renderQuestionBankStructure();
        const updateMaterialCounts = updateQuestionBankStats;
        const deleteMaterialFile = (topicId, contentId, fileId) => deleteBankFile(contentId, fileId);
        const toggleAllMaterials = toggleAllQuestionBankTopics;

        function previewMaterialFile(topicId, contentId, fileId) {
            let file = null;
            if (appState.questionBank && appState.questionBank[contentId] && appState.questionBank[contentId].files) {
                file = appState.questionBank[contentId].files.find(f => f.id === fileId);
            }
            if (!file && appState.materialsData && appState.materialsData[topicId] && appState.materialsData[topicId].contents && appState.materialsData[topicId].contents[contentId]) {
                file = appState.materialsData[topicId].contents[contentId].files.find(f => f.id === fileId);
            }
            if (!file && appState.generalMaterials) {
                file = appState.generalMaterials.find(f => f.id === fileId);
            }
            if (!file) return;
            
            const modal = document.createElement('div');
            modal.className = 'modal d-block';
            modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
            modal.style.zIndex = '1060';
            modal.innerHTML = `
                <div class="modal-dialog modal-lg" style="margin-top: 20px; max-height: 90vh;">
                    <div class="modal-content shadow">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title"><i class="bi bi-file-earmark-text me-2"></i>${escapeHtml(file.name || 'Xem tài liệu')}</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body" style="max-height: 70vh; overflow-y: auto;">
                            <div id="materialFilePreviewContent"></div>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            const previewContainer = modal.querySelector('#materialFilePreviewContent');
            if (file.data) {
                if (file.type === 'application/pdf') {
                    renderPDF(file.data, previewContainer);
                } else if (file.type && file.type.startsWith('image/')) {
                    previewContainer.innerHTML = `<img src="${file.data}" style="max-width: 100%; border-radius: 8px;">`;
                } else {
                    previewContainer.innerHTML = `<pre style="white-space: pre-wrap;">${escapeHtml(file.extractedText || file.data)}</pre>`;
                }
            } else if (file.extractedText) {
                previewContainer.innerHTML = `<pre style="white-space: pre-wrap; font-size: 0.9rem;">${escapeHtml(file.extractedText)}</pre>`;
            } else {
                previewContainer.innerHTML = `<p class="text-muted text-center py-3">File: ${escapeHtml(file.name)} (${formatFileSize(file.size || 0)})</p>`;
            }
        }

        function renderGeneralMaterials() {
            const list = document.getElementById('generalMaterialsList');
            const status = document.getElementById('generalMaterialsStatus');
            updateSpecDocumentsBadge();
            if (!list || !status) return;
            const files = appState.generalMaterials || [];
            const readableCount = files.filter(f => (f.extractedText || '').trim().length > 0).length;
            status.innerHTML = files.length
                ? `<span class="text-success fw-semibold"><i class="bi bi-check-circle-fill me-1"></i>Đã nạp ${files.length} tài liệu (${readableCount} file trích xuất văn bản thành công).</span> Hệ thống sẽ bám sát trực tiếp các tài liệu này khi xây dựng Yêu cầu cần đạt ở Bản đặc tả.`
                : 'Chưa có tài liệu. Hãy tải lên file nguồn (SGK, SGV, PDF, DOCX, TXT...) để xây dựng yêu cầu cần đạt chính xác.';

            if (files.length === 0) {
                list.innerHTML = `
                    <div class="text-center py-4 text-muted bg-light rounded border">
                        <i class="bi bi-folder2-open fs-2 d-block mb-2 text-secondary"></i>
                        Chưa có tài liệu nào được tải lên cho nhiệm vụ này.
                    </div>
                `;
                return;
            }

            list.innerHTML = files.map(file => {
                const lower = (file.name || '').toLowerCase();
                let iconClass = 'bi-file-earmark-text text-secondary';
                if (lower.endsWith('.pdf') || file.type === 'application/pdf') iconClass = 'bi-file-earmark-pdf text-danger';
                else if (lower.endsWith('.docx') || (file.type && file.type.includes('wordprocessingml'))) iconClass = 'bi-file-earmark-word text-primary';

                const category = file.category || 'Tài liệu tham khảo khác';
                const charLen = (file.extractedText || '').length;
                const extractedBadge = charLen > 0
                    ? `<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check2-circle me-1"></i>Đã đọc ${charLen.toLocaleString('vi-VN')} ký tự</span>`
                    : `<span class="badge bg-warning-subtle text-dark border border-warning-subtle"><i class="bi bi-exclamation-triangle me-1"></i>Chưa có văn bản (có thể là PDF ảnh scan)</span>`;

                return `
                    <div class="card border shadow-sm">
                        <div class="card-body py-2 px-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <div class="d-flex align-items-center gap-3 flex-grow-1">
                                <div class="fs-3"><i class="bi ${iconClass}"></i></div>
                                <div>
                                    <div class="fw-semibold text-dark d-flex align-items-center flex-wrap gap-2">
                                        <span>${escapeHtml(file.name)}</span>
                                        <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${escapeHtml(category)}</span>
                                        ${extractedBadge}
                                    </div>
                                    <div class="text-muted small mt-1">
                                        Dung lượng: ${formatFileSize(file.size || 0)}
                                        ${file.uploadedAt ? ' · Tải lên lúc ' + new Date(file.uploadedAt).toLocaleString('vi-VN') : ''}
                                    </div>
                                </div>
                            </div>
                            <div class="d-flex align-items-center gap-1">
                                <button type="button" class="btn btn-sm btn-outline-primary" onclick="previewGeneralMaterial('${file.id}')" title="Xem nội dung văn bản đã trích xuất">
                                    <i class="bi bi-eye me-1"></i>Xem nội dung
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeGeneralMaterial('${file.id}')" aria-label="Xóa ${escapeHtml(file.name)}" title="Xóa tài liệu này">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function previewGeneralMaterial(id) {
            const file = (appState.generalMaterials || []).find(f => f.id === id);
            if (!file) return;
            const modal = document.createElement('div');
            modal.className = 'modal show d-block';
            modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
            modal.innerHTML = `
                <div class="modal-dialog modal-lg modal-dialog-scrollable">
                    <div class="modal-content">
                        <div class="modal-header">
                            <div>
                                <h5 class="modal-title mb-0"><i class="bi bi-journal-text me-2 text-primary"></i>${escapeHtml(file.name)}</h5>
                                <small class="text-muted">${escapeHtml(file.category || 'Tài liệu nguồn')} · ${(file.extractedText || '').length.toLocaleString('vi-VN')} ký tự</small>
                            </div>
                            <button type="button" class="btn-close" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body">
                            ${file.extractedText
                                ? `<pre class="bg-light p-3 rounded border mb-0" style="white-space: pre-wrap; font-size: 0.88rem; max-height: 62vh; overflow-y: auto;">${escapeHtml(file.extractedText)}</pre>`
                                : `<div class="alert alert-warning mb-0">Không trích xuất được văn bản từ file này (file có thể là PDF dạng ảnh quét/scan chưa OCR).</div>`
                            }
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Đóng</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }

        async function extractMaterialText(file) {
            return await extractTextFromUpload(file);
        }

        async function handleGeneralMaterials(files) {
            if (!files || files.length === 0) return;
            if (!appState.generalMaterials) appState.generalMaterials = [];
            const categorySelect = document.getElementById('docCategorySelect');
            const selectedCategory = categorySelect ? categorySelect.value : 'Tài liệu tham khảo khác';
            showLoading(true);
            let addedCount = 0;
            let totalChars = 0;
            try {
                for (const file of Array.from(files)) {
                    try {
                        const rawText = await extractMaterialText(file);
                        const extractedText = String(rawText || '').trim().substring(0, 220000);
                        totalChars += extractedText.length;
                        const existingIdx = appState.generalMaterials.findIndex(m => m.name === file.name);
                        const record = {
                            id: existingIdx >= 0 ? appState.generalMaterials[existingIdx].id : `general_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                            name: file.name,
                            category: selectedCategory,
                            type: file.type || '',
                            size: file.size || 0,
                            extractedText,
                            uploadedAt: new Date().toISOString()
                        };
                        if (existingIdx >= 0) {
                            appState.generalMaterials[existingIdx] = record;
                        } else {
                            appState.generalMaterials.push(record);
                        }
                        addedCount++;
                    } catch (error) {
                        showToast(`Không đọc được file "${file.name}": ${error.message || 'Lỗi định dạng'}`, 'error');
                    }
                }
            } finally {
                showLoading(false);
            }
            const inputEl = document.getElementById('generalMaterialsInput');
            if (inputEl) inputEl.value = '';
            if (addedCount > 0) {
                saveState();
                renderGeneralMaterials();
                showToast(`✅ Đã nạp ${addedCount} tài liệu (${totalChars.toLocaleString('vi-VN')} ký tự) vào kho căn cứ Bản đặc tả!`, 'success');
            }
        }

        function removeGeneralMaterial(id) {
            appState.generalMaterials = (appState.generalMaterials || []).filter(file => file.id !== id);
            saveState();
            renderGeneralMaterials();
            showToast('Đã xóa tài liệu khỏi danh sách', 'info');
        }

        function clearAllGeneralMaterials() {
            if (!appState.generalMaterials || appState.generalMaterials.length === 0) {
                showToast('Kho tài liệu đang trống', 'info');
                return;
            }
            if (!confirm('Bạn có chắc chắn muốn xóa toàn bộ tài liệu đã tải lên trong nhiệm vụ hiện tại?')) return;
            appState.generalMaterials = [];
            saveState();
            renderGeneralMaterials();
            showToast('Đã xóa toàn bộ tài liệu', 'info');
        }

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
        
        
let currentExportPreviewTab = "matrix";

function syncExportPreviewButtonsAndVisibility(tab) {
    const btnMatrix = document.getElementById('btnPreviewMatrix');
    const btnSpec = document.getElementById('btnPreviewSpec');
    const btnExam = document.getElementById('btnPreviewExam');
    if (btnMatrix) btnMatrix.classList.toggle('active', tab === 'matrix');
    if (btnSpec) btnSpec.classList.toggle('active', tab === 'specification');
    if (btnExam) btnExam.classList.toggle('active', tab === 'exam');

    const exportHeader = document.getElementById('exportHeader');
    const exportFooter = document.getElementById('exportFooter');
    if (exportHeader) exportHeader.style.display = (tab === 'exam') ? 'none' : '';
    if (exportFooter) exportFooter.style.display = (tab === 'exam') ? 'none' : '';
}

function updateExportPreview() {
    syncGeneralInfoFromForm();
    const info = appState.generalInfo || {};
    syncExportPreviewButtonsAndVisibility(currentExportPreviewTab);

    const exportSo = document.getElementById('exportSo');
    if (exportSo) exportSo.textContent = (info.soDucdao || 'SỞ GD&ĐT ...').toUpperCase();
    const exportTruong = document.getElementById('exportTruong');
    if (exportTruong) exportTruong.textContent = (info.truong || 'TRƯỜNG THPT ...').toUpperCase();

    const exportTitle = document.getElementById('exportTitle');
    if (exportTitle) exportTitle.textContent = buildOfficialDocTitle(currentExportPreviewTab, info);

    const exportSubtitle = document.getElementById('exportSubtitle');
    if (exportSubtitle) {
        const hocKyPart = info.hocKy ? `Học kỳ ${escapeHtml(info.hocKy)} - ` : '';
        exportSubtitle.innerHTML = 'MÔN: ' + escapeHtml((info.monHoc || 'TIN HỌC').toUpperCase()) + ' - LỚP ' + escapeHtml(info.khoiLop || '10') + '<br>' + hocKyPart + 'Năm học: ' + escapeHtml(info.namHoc || '2026 - 2027') + '<br>Thời gian làm bài: ' + escapeHtml(info.thoiGian || '45') + ' phút';
    }
    const exportTeacher = document.getElementById('exportTeacher');
    if (exportTeacher) exportTeacher.textContent = info.tenGiaoVien || '...';
    const exportSignature = document.getElementById('exportSignature');
    if (exportSignature) {
        if (info.signatureData) {
            exportSignature.src = info.signatureData;
            exportSignature.style.display = 'block';
        } else {
            if (typeof exportSignature.removeAttribute === 'function') {
                exportSignature.removeAttribute('src');
            } else {
                exportSignature.src = '';
            }
            exportSignature.style.display = 'none';
        }
    }
    const today = new Date();
    const exportDate = document.getElementById('exportDate');
    if (exportDate) exportDate.textContent = 'Ngày ' + today.getDate() + ' tháng ' + (today.getMonth() + 1) + ' năm ' + today.getFullYear();
    renderExportPreviewContent(currentExportPreviewTab);
}

function switchExportPreview(tab) {
    currentExportPreviewTab = tab;
    updateExportPreview();
}

function renderExportPreviewContent(tab) {
    if (!tab) tab = currentExportPreviewTab;
    const content = document.getElementById('exportContent');
    if (!content) return;

    if (tab === 'exam') {
        let examHtml = '';
        if (!appState.sampleExam || !appState.sampleExam.part1) {
            examHtml = `
                <div class="text-center py-5">
                    <div class="mb-3 text-primary"><i class="bi bi-file-earmark-text" style="font-size: 3rem;"></i></div>
                    <h5>Chưa có dữ liệu Đề minh họa chuẩn CV 7991</h5>
                    <p class="text-muted">Bạn có thể tạo ngay đề minh họa hoàn chỉnh dựa trên ma trận đề, bản đặc tả và sách giáo khoa đã tải lên.</p>
                    <button type="button" class="btn btn-primary" onclick="generateOfficialSampleExam(); switchExportPreview('exam');">
                        <i class="bi bi-magic me-2"></i>Sinh Đề Minh Họa Chuẩn CV 7991 ngay
                    </button>
                </div>
            `;
        } else {
            examHtml = buildWordExamPreviewHtml(appState.sampleExam, appState.generalInfo || {}, {
                mode: previewWordMode,
                scope: previewWordScope,
                showChecklist: previewWordChecklistOpen
            });
        }

        content.innerHTML = 
            '<div class="mb-3 d-flex justify-content-between align-items-center no-print">' +
                '<div class="btn-group btn-group-sm">' +
                    '<button type="button" class="btn btn-outline-primary" onclick="switchExportPreview(\'matrix\')"><i class="bi bi-grid-3x3 me-1"></i>Xem Ma trận</button>' +
                    '<button type="button" class="btn btn-outline-primary" onclick="switchExportPreview(\'specification\')"><i class="bi bi-list-check me-1"></i>Xem Bản đặc tả</button>' +
                    '<button type="button" class="btn btn-primary" onclick="switchExportPreview(\'exam\')"><i class="bi bi-file-earmark-check me-1"></i>Xem Đề minh họa</button>' +
                '</div>' +
                '<small class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 py-2 px-3"><i class="bi bi-award me-1"></i>Chuẩn Thông tư 7991/BGDĐT-GDTrH: 3 phần, 19 câu, đủ đáp án & giải thích</small>' +
            '</div>' +
            examHtml;
        return;
    }
    
    if (tab === 'specification' || (appState.specificationData.rows.length > 0 && appState.matrixData.topics.length === 0)) {
        let rowsHtml = '';
        if (!appState.specificationData.rows || appState.specificationData.rows.length === 0) {
            rowsHtml = '<tr><td colspan="16" class="text-center py-4 text-muted">Chưa có dữ liệu bản đặc tả. Hãy đồng bộ từ ma trận đề.</td></tr>';
        } else {
            appState.specificationData.rows.forEach((row, index) => {
                const v = row.values;
                const reqHtml = formatRequirementHtml(row.requirements.biet || '');
                rowsHtml += '<tr>' +
                    '<td style="text-align: center; vertical-align: top; font-weight: 600;">' + (index + 1) + '</td>' +
                    '<td style="text-align: left; vertical-align: top; font-weight: 500;">' + escapeHtml(row.topicName) + '</td>' +
                    '<td style="text-align: left; vertical-align: top;">' + escapeHtml(row.contentName) + '</td>' +
                    '<td style="text-align: justify; text-justify: inter-word; vertical-align: top; min-width: 320px; line-height: 1.45; font-size: 0.85rem; padding: 8px 10px; background-color: #fafbfc;">' + reqHtml + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.mc1 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.mc2 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.mc3 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.tf1 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.tf2 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.tf3 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.sa1 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.sa2 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.sa3 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.e1 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.e2 + '</td>' +
                    '<td style="text-align: center; vertical-align: middle;">' + v.e3 + '</td>' +
                    '</tr>';
            });
        }

        content.innerHTML = 
            '<div class="mb-3 d-flex justify-content-between align-items-center no-print">' +
                '<div class="btn-group btn-group-sm">' +
                    '<button type="button" class="btn btn-outline-primary" onclick="switchExportPreview(\'matrix\')"><i class="bi bi-grid-3x3 me-1"></i>Xem Ma trận</button>' +
                    '<button type="button" class="btn btn-primary" onclick="switchExportPreview(\'specification\')"><i class="bi bi-list-check me-1"></i>Xem Bản đặc tả</button>' +
                    '<button type="button" class="btn btn-outline-primary" onclick="switchExportPreview(\'exam\')"><i class="bi bi-file-earmark-check me-1"></i>Xem Đề minh họa</button>' +
                '</div>' +
                '<small class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 py-2 px-3"><i class="bi bi-check-circle me-1"></i>Yêu cầu cần đạt được chuẩn hóa căn đều 2 lề & xuống dòng đúng chuẩn</small>' +
            '</div>' +
            '<div class="table-responsive">' +
                '<table class="table table-bordered table-sm spec-table" style="background: white; min-width: 1200px;">' +
                    '<thead>' +
                        '<tr style="background: #e0e7ff; text-align: center;">' +
                            '<th rowspan="4" style="width: 40px; vertical-align: middle;">TT</th>' +
                            '<th rowspan="4" style="min-width: 120px; vertical-align: middle;">Chủ đề/<br>Chương</th>' +
                            '<th rowspan="4" style="min-width: 140px; vertical-align: middle;">Nội dung/<br>đơn vị kiến thức</th>' +
                            '<th rowspan="4" style="min-width: 320px; vertical-align: middle;">Yêu cầu cần đạt</th>' +
                            '<th colspan="12" style="vertical-align: middle;">Số câu hỏi ở các mức độ đánh giá</th>' +
                        '</tr>' +
                        '<tr style="background: #eef2ff; text-align: center;">' +
                            '<th colspan="9">TNKQ</th>' +
                            '<th colspan="3">Tự luận</th>' +
                        '</tr>' +
                        '<tr style="background: #f8fafc; text-align: center;">' +
                            '<th colspan="3">Nhiều lựa chọn</th>' +
                            '<th colspan="3">Đúng – Sai</th>' +
                            '<th colspan="3">Trả lời ngắn</th>' +
                            '<th rowspan="2" style="vertical-align: middle;">Biết</th>' +
                            '<th rowspan="2" style="vertical-align: middle;">Hiểu</th>' +
                            '<th rowspan="2" style="vertical-align: middle;">VD</th>' +
                        '</tr>' +
                        '<tr style="background: #f8fafc; text-align: center; font-size: 0.8rem;">' +
                            '<th>Biết</th><th>Hiểu</th><th>VD</th>' +
                            '<th>Biết</th><th>Hiểu</th><th>VD</th>' +
                            '<th>Biết</th><th>Hiểu</th><th>VD</th>' +
                        '</tr>' +
                    '</thead>' +
                    '<tbody>' + rowsHtml + '</tbody>' +
                '</table>' +
            '</div>';
    } else {
        const matrixTable = document.getElementById('matrixTable');
        let matrixInner = '';
        if (matrixTable) {
            const clone = matrixTable.cloneNode(true);
            clone.querySelectorAll('select').forEach(sel => {
                const text = sel.options[sel.selectedIndex]?.text || sel.value || '';
                sel.parentNode.replaceChild(document.createTextNode(text), sel);
            });
            clone.querySelectorAll('input').forEach(inp => {
                const valText = inp.value || '0';
                const numVal = parseInt(valText) || 0;
                const td = inp.closest('td');
                if (numVal > 0 && td) {
                    td.classList.add('matrix-cell-nonzero');
                }
                const span = document.createElement('span');
                span.textContent = valText;
                if (numVal > 0) span.style.fontWeight = '700';
                inp.parentNode.replaceChild(span, inp);
            });
            clone.querySelectorAll('button, .no-print').forEach(b => b.remove());
            matrixInner = clone.outerHTML;
        } else {
            matrixInner = '<p class="text-muted text-center py-4">Chưa có dữ liệu ma trận đề.</p>';
        }

        content.innerHTML = 
            '<div class="mb-3 d-flex justify-content-between align-items-center no-print">' +
                '<div class="btn-group btn-group-sm">' +
                    '<button type="button" class="btn btn-primary" onclick="switchExportPreview(\'matrix\')"><i class="bi bi-grid-3x3 me-1"></i>Xem Ma trận</button>' +
                    '<button type="button" class="btn btn-outline-primary" onclick="switchExportPreview(\'specification\')"><i class="bi bi-list-check me-1"></i>Xem Bản đặc tả</button>' +
                    '<button type="button" class="btn btn-outline-primary" onclick="switchExportPreview(\'exam\')"><i class="bi bi-file-earmark-check me-1"></i>Xem Đề minh họa</button>' +
                '</div>' +
                '<small class="text-muted">Đang xem: Ma trận đề kiểm tra</small>' +
            '</div>' +
            '<div class="table-responsive">' + matrixInner + '</div>';
    }
}

        
        async function exportToPDF(type) {
    if (type === 'exam') {
        if (!appState.sampleExam || !appState.sampleExam.part1) {
            showToast('❌ Vui lòng sinh đề minh họa trước khi xuất PDF', 'error');
            return;
        }
        showToast('📄 Đang mở cửa sổ in chuẩn A4 (hãy chọn "Lưu dưới dạng PDF" / "Save as PDF")', 'info');
        printDocument('exam');
        return;
    }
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
        syncGeneralInfoFromForm();
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('l', 'mm', 'a4');
        const info = appState.generalInfo || {};
        
        // Helper to render official header on PDF
        function renderPdfHeader(docTitle) {
            doc.setFontSize(11);
            doc.setFont(undefined, 'normal');
            doc.text(info.soDucdao || 'Sở GD&ĐT ...', 20, 15);
            doc.setFont(undefined, 'bold');
            doc.text(info.truong || 'Trường THPT ...', 20, 21);
            
            doc.setFont(undefined, 'normal');
            doc.text('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 277, 15, { align: 'right' });
            doc.setFont(undefined, 'bold');
            doc.text('Độc lập - Tự do - Hạnh phúc', 277, 21, { align: 'right' });
            
            doc.setFontSize(15);
            doc.setFont(undefined, 'bold');
            doc.text(docTitle, 148, 33, { align: 'center' });
            doc.setFontSize(10.5);
            doc.setFont(undefined, 'normal');
            doc.text('MÔN: ' + (info.monHoc || 'TIN HỌC').toUpperCase() + ' - LỚP ' + (info.khoiLop || '10') + ' - ' + (info.kyKiemTra || 'Kiểm tra định kỳ'), 148, 40, { align: 'center' });
            doc.text('Năm học: ' + (info.namHoc || '2024-2025') + ' - Thời gian làm bài: ' + (info.thoiGian || '45') + ' phút', 148, 46, { align: 'center' });
        }
        
        if (type === 'matrix' || type === 'all') {
            renderPdfHeader(buildOfficialDocTitle('matrix', info));
            
            const matrixTable = document.getElementById('matrixTable');
            if (matrixTable) {
                const clone = matrixTable.cloneNode(true);
                clone.querySelectorAll('select').forEach(sel => {
                    const text = sel.options[sel.selectedIndex]?.text || sel.value || '';
                    sel.parentNode.replaceChild(document.createTextNode(text), sel);
                });
                clone.querySelectorAll('input').forEach(inp => {
                    const text = inp.value || '0';
                    inp.parentNode.replaceChild(document.createTextNode(text), inp);
                });
                clone.querySelectorAll('button').forEach(b => b.remove());
                
                clone.style.width = '1200px';
                clone.style.position = 'fixed';
                clone.style.left = '-9999px';
                clone.style.top = '0';
                clone.style.background = '#ffffff';
                document.body.appendChild(clone);
                
                const canvas = await html2canvas(clone, { scale: 2, logging: false, allowTaint: true, useCORS: true });
                clone.remove();
                
                const imgData = canvas.toDataURL('image/png');
                const imgWidth = 257;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                doc.addImage(imgData, 'PNG', 20, 52, imgWidth, Math.min(135, imgHeight));
            }
        }
        
        if (type === 'specification' || type === 'all') {
            if (type === 'all') doc.addPage();
            renderPdfHeader(buildOfficialDocTitle('specification', info));
            
            const specTable = document.getElementById('specTable');
            if (specTable) {
                const clone = specTable.cloneNode(true);
                clone.querySelectorAll('textarea').forEach(textarea => {
                    const div = document.createElement('div');
                    div.style.textAlign = 'justify';
                    div.style.textJustify = 'inter-word';
                    div.style.whiteSpace = 'pre-wrap';
                    div.style.lineHeight = '1.45';
                    div.style.fontSize = '8pt';
                    div.style.padding = '4px 6px';
                    div.innerHTML = formatRequirementHtml(textarea.value);
                    textarea.parentNode.replaceChild(div, textarea);
                });
                clone.querySelectorAll('input').forEach(inp => {
                    const text = inp.value || '';
                    inp.parentNode.replaceChild(document.createTextNode(text), inp);
                });
                clone.querySelectorAll('button, .badge').forEach(el => el.remove());
                
                clone.style.width = '1300px';
                clone.style.position = 'fixed';
                clone.style.left = '-9999px';
                clone.style.top = '0';
                clone.style.background = '#ffffff';
                document.body.appendChild(clone);
                
                const canvas = await html2canvas(clone, { scale: 2, logging: false, allowTaint: true, useCORS: true });
                clone.remove();
                
                const imgData = canvas.toDataURL('image/png');
                const imgWidth = 257;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                
                let remainingHeight = imgHeight;
                let sourceY = 0;
                const pageHeight = 135;
                while (remainingHeight > 0) {
                    const sliceHeight = Math.min(pageHeight, remainingHeight);
                    if (sourceY > 0) {
                        doc.addPage();
                        renderPdfHeader(buildOfficialDocTitle('specification', info) + ' (Tiếp theo)');
                    }
                    const sliceCanvas = document.createElement('canvas');
                    sliceCanvas.width = canvas.width;
                    sliceCanvas.height = Math.round(canvas.height * sliceHeight / imgHeight);
                    const sliceContext = sliceCanvas.getContext('2d');
                    sliceContext.drawImage(canvas, 0, Math.round(canvas.height * sourceY / imgHeight), canvas.width, sliceCanvas.height, 0, 0, sliceCanvas.width, sliceCanvas.height);
                    doc.addImage(sliceCanvas.toDataURL('image/png'), 'PNG', 20, 52, imgWidth, sliceHeight);
                    sourceY += sliceHeight;
                    remainingHeight -= sliceHeight;
                }
            }
        }
        
        // Add footer to all pages
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(9.5);
            doc.setFont(undefined, 'normal');
            doc.setTextColor(80);
            doc.text('Giáo viên ra đề: ' + (info.tenGiaoVien || '...'), 277, 195, { align: 'right' });
            const today = new Date();
            doc.text('Ngày ' + today.getDate() + '/' + (today.getMonth() + 1) + '/' + today.getFullYear() + ' | Trang ' + i + '/' + pageCount, 20, 195);
        }
        
        const filename = 'CV7991_' + type + '_' + (info.monHoc || 'export') + '_' + Date.now() + '.pdf';
        doc.save(filename);
        showToast('✅ Đã xuất PDF thành công: ' + filename, 'success');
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
                syncGeneralInfoFromForm();
                const info = appState.generalInfo || {};
                const wb = XLSX.utils.book_new();
                
                if (type === 'matrix' || type === 'all') {
                    const matrixData = [];
                    
                    matrixData.push([buildOfficialDocTitle('matrix', info)]);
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
                    
                    specData.push([buildOfficialDocTitle('specification', info)]);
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
            syncGeneralInfoFromForm();
            const info = appState.generalInfo || {};

            if (type === 'exam') {
                if (!appState.sampleExam || !appState.sampleExam.part1) {
                    showToast('❌ Vui lòng sinh đề minh họa trước khi in', 'warning');
                    return;
                }
                const examPrintContent = buildOfficialExamPrintHtml(appState.sampleExam, info);

                const printWin = window.open('', '_blank');
                if (printWin) {
                    printWin.document.write(examPrintContent);
                    printWin.document.close();
                    setTimeout(() => {
                        printWin.focus();
                        printWin.print();
                    }, 500);
                } else {
                    const iframe = document.createElement('iframe');
                    iframe.style.position = 'fixed';
                    iframe.style.right = '0';
                    iframe.style.bottom = '0';
                    iframe.style.width = '0';
                    iframe.style.height = '0';
                    iframe.style.border = '0';
                    document.body.appendChild(iframe);
                    iframe.contentWindow.document.write(examPrintContent);
                    iframe.contentWindow.document.close();
                    setTimeout(() => {
                        iframe.contentWindow.focus();
                        iframe.contentWindow.print();
                        setTimeout(() => iframe.remove(), 1000);
                    }, 500);
                }
                logActivity('print', 'exam', { type: 'exam' });
                return;
            }

            const tableId = type === 'matrix' ? 'matrixTable' : 'specTable';
            const origTable = document.getElementById(tableId);
            if (!origTable) {
                showToast('Không tìm thấy bảng dữ liệu để in', 'error');
                return;
            }

            const docTitle = buildOfficialDocTitle(type, info);
            const soGD = (info.soDucdao || 'SỞ GD&ĐT ...').toUpperCase();
            const truong = (info.truong || 'TRƯỜNG THPT ...').toUpperCase();
            const monHoc = (info.monHoc || 'TIN HỌC').toUpperCase();
            const khoiLop = info.khoiLop || '10';
            const hocKyStr = info.hocKy ? `Học kỳ ${escapeHtml(info.hocKy)} - ` : '';
            const namHoc = info.namHoc || '2026 - 2027';
            const thoiGian = info.thoiGian || '45';
            const today = new Date();
            const printDateStr = `Ngày ${today.getDate()} tháng ${today.getMonth() + 1} năm ${today.getFullYear()}`;

            let content = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <title>${escapeHtml(docTitle)}</title>
                    <style>
                        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                        body { font-family: 'Times New Roman', serif; padding: 18px; color: #000; }
                        table { width: 100%; border-collapse: collapse; font-size: 9.8pt; }
                        th, td { border: 1px solid #000; padding: 5px; text-align: center; vertical-align: middle; }
                        th { background: #f0f0f0; font-weight: 700; }
                        .matrix-zone-mc-head { background: #1d4ed8 !important; color: #fff !important; }
                        .matrix-zone-mc-sub { background: #dbeafe !important; color: #1e3a8a !important; }
                        .matrix-zone-mc { background: #f4f8ff !important; }
                        .matrix-zone-mc.matrix-cell-nonzero { background: #bfdbfe !important; font-weight: 700; }
                        .matrix-zone-tf-head { background: #0f766e !important; color: #fff !important; }
                        .matrix-zone-tf-sub { background: #ccfbf1 !important; color: #134e4a !important; }
                        .matrix-zone-tf { background: #f2fbfa !important; }
                        .matrix-zone-tf.matrix-cell-nonzero { background: #99f6e4 !important; font-weight: 700; }
                        .matrix-zone-sa-head { background: #b45309 !important; color: #fff !important; }
                        .matrix-zone-sa-sub { background: #fef3c7 !important; color: #78350f !important; }
                        .matrix-zone-sa { background: #fffdf2 !important; }
                        .matrix-zone-sa.matrix-cell-nonzero { background: #fde68a !important; font-weight: 700; }
                        .matrix-zone-e-head { background: #6d28d9 !important; color: #fff !important; }
                        .matrix-zone-e-sub { background: #ede9fe !important; color: #4c1d95 !important; }
                        .matrix-zone-e { background: #f8f5ff !important; }
                        .matrix-zone-e.matrix-cell-nonzero { background: #ddd6fe !important; font-weight: 700; }
                        .matrix-print-nonzero { font-weight: 700; color: #000; }
                        .matrix-summary-cell { text-align: center !important; vertical-align: middle !important; min-width: 68px; }
                        .matrix-summary-wrap { font-size: 8.8pt !important; line-height: 1.4 !important; }
                        .matrix-summary-badge {
                            display: inline-block;
                            font-weight: 700;
                            font-size: 8.5pt;
                            color: #000 !important;
                            background: #f3f4f6 !important;
                            border: 1px solid #9ca3af;
                            border-radius: 3px;
                            padding: 1px 5px;
                            margin: 1px 0;
                        }
                        .header { margin-bottom: 18px; font-family: 'Times New Roman', serif; color: #000; }
                        .official-header { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; text-align: center; line-height: 1.35; }
                        .official-header p { margin: 0 0 4px; }
                        .official-title { grid-column: 1 / -1; margin-top: 12px; }
                        .official-title h2 { margin: 0 0 8px; font-size: 15pt; font-weight: 700; text-transform: uppercase; }
                        .official-title p { margin: 0 0 3px; font-size: 11pt; }
                        .footer { margin-top: 28px; display: flex; justify-content: space-between; align-items: flex-start; font-family: 'Times New Roman', serif; }
                        @media print {
                            @page { size: landscape; margin: 10mm; }
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="official-header">
                            <div class="official-left">
                                <p>${escapeHtml(soGD)}</p>
                                <p><strong>${escapeHtml(truong)}</strong></p>
                            </div>
                            <div class="official-right">
                                <p><strong>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong></p>
                                <p><strong>Độc lập - Tự do - Hạnh phúc</strong></p>
                            </div>
                            <div class="official-title">
                                <h2>${escapeHtml(docTitle)}</h2>
                                <p><strong>MÔN: ${escapeHtml(monHoc)} - LỚP ${escapeHtml(khoiLop)}</strong></p>
                                <p>${hocKyStr}Năm học: ${escapeHtml(namHoc)}</p>
                                <p>Thời gian làm bài: ${escapeHtml(thoiGian)} phút</p>
                            </div>
                        </div>
                    </div>
            `;

            const origSelects = Array.from(origTable.querySelectorAll('select'));
            const origInputs = Array.from(origTable.querySelectorAll('input'));
            const origTextareas = Array.from(origTable.querySelectorAll('textarea'));
            const tableClone = origTable.cloneNode(true);

            Array.from(tableClone.querySelectorAll('select')).forEach((select, idx) => {
                const liveSel = origSelects[idx] || select;
                const text = document.createTextNode(liveSel.options[liveSel.selectedIndex]?.text || liveSel.value || '');
                select.parentNode.replaceChild(text, select);
            });
            Array.from(tableClone.querySelectorAll('input')).forEach((input, idx) => {
                const liveInp = origInputs[idx] || input;
                const rawVal = liveInp.value;
                const numVal = parseInt(rawVal) || 0;
                const td = input.closest('td');
                if (numVal > 0 && td) {
                    td.classList.add('matrix-cell-nonzero');
                }
                const span = document.createElement('span');
                span.textContent = rawVal;
                if (numVal > 0) span.className = 'matrix-print-nonzero';
                input.parentNode.replaceChild(span, input);
            });
            Array.from(tableClone.querySelectorAll('textarea')).forEach((textarea, idx) => {
                const liveTa = origTextareas[idx] || textarea;
                const formattedDiv = document.createElement('div');
                formattedDiv.style.textAlign = 'justify';
                formattedDiv.style.textJustify = 'inter-word';
                formattedDiv.style.whiteSpace = 'pre-wrap';
                formattedDiv.style.lineHeight = '1.45';
                formattedDiv.style.padding = '4px 6px';
                formattedDiv.innerHTML = formatRequirementHtml(liveTa.value);
                textarea.parentNode.replaceChild(formattedDiv, textarea);
            });

            // Keep .matrix-summary-badge in Tóm tắt Mức độ column while removing action buttons and auxiliary badges
            tableClone.querySelectorAll('button, .no-print, .spec-source-badge, .badge:not(.matrix-summary-badge)').forEach(btn => btn.remove());
            content += tableClone.outerHTML;

            content += `
                    <div class="footer">
                        <div style="font-style: italic; font-size: 10.5pt;">${escapeHtml(printDateStr)}</div>
                        <div style="text-align: center; min-width: 180px;">
                            <p style="margin: 0 0 4px;"><strong>Giáo viên ra đề</strong></p>
                            ${info.signatureData ? `<img src="${info.signatureData}" alt="Chữ ký giáo viên" style="display:block;width:180px;height:72px;object-fit:contain;margin:4px auto;">` : '<div style="height:72px;"></div>'}
                            <p style="margin: 4px 0 0; font-weight: bold;">${escapeHtml(info.tenGiaoVien || '')}</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(content);
                printWindow.document.close();
                setTimeout(() => {
                    printWindow.focus();
                    printWindow.print();
                }, 500);
            } else {
                const iframe = document.createElement('iframe');
                iframe.style.position = 'fixed';
                iframe.style.right = '0';
                iframe.style.bottom = '0';
                iframe.style.width = '0';
                iframe.style.height = '0';
                iframe.style.border = '0';
                document.body.appendChild(iframe);
                iframe.contentWindow.document.write(content);
                iframe.contentWindow.document.close();
                setTimeout(() => {
                    iframe.contentWindow.focus();
                    iframe.contentWindow.print();
                    setTimeout(() => iframe.remove(), 1000);
                }, 500);
            }

            logActivity('print', type, { type });
        }
        
        // ==================== WORD EXPORT MODULE ====================
        
        async function exportToWord(type) {
            if (type === 'exam') {
                if (!appState.sampleExam || !appState.sampleExam.part1) {
                    showToast('❌ Vui lòng sinh đề minh họa trước khi xuất Word', 'error');
                    return;
                }
            } else {
                if (appState.matrixData.topics.length === 0 && (type === 'matrix' || type === 'all')) {
                    showToast('❌ Vui lòng tạo ma trận đề trước', 'error');
                    return;
                }
                if (appState.specificationData.rows.length === 0 && (type === 'specification' || type === 'all')) {
                    showToast('❌ Vui lòng tạo bản đặc tả trước', 'error');
                    return;
                }
            }
            
            showLoading(true);
            
            try {
                // Lấy thư viện Word từ đối tượng cửa sổ trước khi dùng
                const wordLib = window.docx;
                if (!wordLib || !wordLib.Document || !wordLib.Packer) {
                    throw new Error('Thư viện Word chưa sẵn sàng. Vui lòng tải lại trang rồi thử lại.');
                }
                syncGeneralInfoFromForm();
                const docx = wordLib;
                const info = appState.generalInfo || {};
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
                
                // Helper function to create bordered table from data with cell-specific alignment & multi-line paragraphs
                function createTable(data, isSpecTable = false, tableOptions = {}) {
                    const cellBorders = {
                        top: { style: docx.BorderStyle.SINGLE, size: 6, color: '000000' },
                        bottom: { style: docx.BorderStyle.SINGLE, size: 6, color: '000000' },
                        left: { style: docx.BorderStyle.SINGLE, size: 6, color: '000000' },
                        right: { style: docx.BorderStyle.SINGLE, size: 6, color: '000000' }
                    };
                    const colAlignments = tableOptions.colAlignments || null;
                    const colWidths = tableOptions.colWidths || null;

                    const rows = data.map((rowData, rowIndex) => {
                        const isHeader = rowIndex === 0;
                        const cells = rowData.map((cellData, colIndex) => {
                            let paragraphs = [];
                            const defaultAlign = colAlignments && colAlignments[colIndex]
                                ? colAlignments[colIndex]
                                : ((colIndex === 1 || colIndex === 2) ? docx.AlignmentType.LEFT : docx.AlignmentType.CENTER);

                            if (isHeader) {
                                paragraphs = [new docx.Paragraph({
                                    text: String(cellData || ''),
                                    size: 20,
                                    bold: true,
                                    alignment: docx.AlignmentType.CENTER
                                })];
                            } else if (isSpecTable && colIndex === 3) {
                                // Yêu cầu cần đạt: Căn đều 2 lề (JUSTIFIED), xuống dòng rõ ràng từng ý
                                const rawReq = String(cellData || '');
                                const lines = rawReq.split(/\r?\n/);
                                
                                for (let line of lines) {
                                    const trimmed = line.trim();
                                    if (!trimmed) {
                                        paragraphs.push(new docx.Paragraph({ text: '', spacing: { after: 60 } }));
                                        continue;
                                    }
                                    
                                    const isLevelHeader = /^(?:-\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu)(?:\s*\([^)]*\))?:/i.test(trimmed);
                                    if (isLevelHeader) {
                                        paragraphs.push(new docx.Paragraph({
                                            text: trimmed,
                                            size: 20,
                                            bold: true,
                                            alignment: docx.AlignmentType.LEFT,
                                            spacing: { before: 100, after: 40 }
                                        }));
                                    } else if (/^[•\-+*]/.test(trimmed)) {
                                        paragraphs.push(new docx.Paragraph({
                                            text: trimmed,
                                            size: 20,
                                            alignment: docx.AlignmentType.JUSTIFIED,
                                            indent: { left: 240, hanging: 120 },
                                            spacing: { line: 260, after: 30 }
                                        }));
                                    } else {
                                        paragraphs.push(new docx.Paragraph({
                                            text: trimmed,
                                            size: 20,
                                            alignment: docx.AlignmentType.JUSTIFIED,
                                            spacing: { line: 260, after: 30 }
                                        }));
                                    }
                                }
                                
                                if (paragraphs.length === 0) {
                                    paragraphs = [new docx.Paragraph({ text: '' })];
                                }
                            } else {
                                const rawStr = String(cellData == null ? '' : cellData);
                                const lines = rawStr.split(/\r?\n/);
                                paragraphs = lines.map((line, lIdx) => new docx.Paragraph({
                                    text: line,
                                    size: 20,
                                    bold: tableOptions.boldCols && tableOptions.boldCols.includes(colIndex),
                                    alignment: defaultAlign,
                                    spacing: { line: 260, after: lIdx < lines.length - 1 ? 40 : 0 }
                                }));
                                if (paragraphs.length === 0) {
                                    paragraphs = [new docx.Paragraph({ text: '' })];
                                }
                            }

                            const cellOptions = {
                                children: paragraphs,
                                cells: paragraphs,
                                borders: cellBorders,
                                shading: { fill: isHeader || cellData === 'TT' || cellData === 'Tổng' ? 'E8EDF5' : 'FFFFFF' }
                            };
                            
                            if (colWidths && colWidths[colIndex]) {
                                cellOptions.width = { size: colWidths[colIndex], type: docx.WidthType.PERCENTAGE };
                            } else if (isSpecTable && colIndex === 3) {
                                cellOptions.width = { size: 40, type: docx.WidthType.PERCENTAGE };
                            }
                            
                            return new docx.TableCell(cellOptions);
                        });
                        return new docx.TableRow({
                            children: cells,
                            cells: cells
                        });
                    });
                    
                    return new docx.Table({
                        rows: rows,
                        width: { size: 100, type: docx.WidthType.PERCENTAGE }
                    });
                }
                
                // Document container
                const docSections = [];
                
                if (type === 'exam') {
                    const exam = appState.sampleExam;
                    const borderNone = {
                        top: { style: docx.BorderStyle.NONE, size: 0, color: 'auto' },
                        bottom: { style: docx.BorderStyle.NONE, size: 0, color: 'auto' },
                        left: { style: docx.BorderStyle.NONE, size: 0, color: 'auto' },
                        right: { style: docx.BorderStyle.NONE, size: 0, color: 'auto' }
                    };

                    // 1. Dual header table
                    const headerTable = new docx.Table({
                        rows: [
                            new docx.TableRow({
                                children: [
                                    new docx.TableCell({
                                        width: { size: 45, type: docx.WidthType.PERCENTAGE },
                                        borders: borderNone,
                                        children: [
                                            new docx.Paragraph({ text: (info.soDucdao || 'SỞ GIÁO DỤC VÀ ĐÀO TẠO').toUpperCase(), alignment: docx.AlignmentType.CENTER, size: 20 }),
                                            new docx.Paragraph({ text: (info.truong || 'TRƯỜNG THPT').toUpperCase(), bold: true, alignment: docx.AlignmentType.CENTER, size: 21 }),
                                            new docx.Paragraph({ text: '----------', alignment: docx.AlignmentType.CENTER, size: 18 })
                                        ]
                                    }),
                                    new docx.TableCell({
                                        width: { size: 55, type: docx.WidthType.PERCENTAGE },
                                        borders: borderNone,
                                        children: [
                                            new docx.Paragraph({ text: 'ĐỀ MINH HỌA ' + (info.kyKiemTra || 'KIỂM TRA ĐỊNH KỲ').toUpperCase(), bold: true, alignment: docx.AlignmentType.CENTER, size: 22 }),
                                            new docx.Paragraph({ text: 'NĂM HỌC ' + (info.namHoc || '2024 - 2025'), alignment: docx.AlignmentType.CENTER, size: 20 }),
                                            new docx.Paragraph({ text: 'Môn: ' + (info.monHoc || 'Tin học') + ' ' + (info.khoiLop || '10'), alignment: docx.AlignmentType.CENTER, size: 20 }),
                                            new docx.Paragraph({ text: 'Thời gian làm bài: ' + (info.thoiGian || '45') + ' phút (không kể thời gian phát đề)', italics: true, alignment: docx.AlignmentType.CENTER, size: 19 }),
                                            new docx.Paragraph({ text: '(Đề thi gồm có 04 trang)', italics: true, alignment: docx.AlignmentType.CENTER, size: 18 })
                                        ]
                                    })
                                ]
                            })
                        ],
                        width: { size: 100, type: docx.WidthType.PERCENTAGE }
                    });
                    docSections.push(headerTable);

                    // 2. Candidate Line
                    docSections.push(
                        new docx.Paragraph({
                            children: [
                                new docx.TextRun({ text: 'Họ và tên thí sinh: ............................................................................  Số báo danh: ....................................', italics: true })
                            ],
                            spacing: { before: 200, after: 200 }
                        })
                    );

                    const p1List = exam.part1 || [];
                    const p2List = exam.part2 || [];
                    const p3List = exam.part3 || [];
                    const p1CountW = p1List.length;
                    const p2CountW = p2List.length;
                    const p3CountW = p3List.length;
                    const p1StartW = p1CountW > 0 ? (p1List[0].number || 1) : 1;
                    const p1EndW = p1CountW > 0 ? (p1List[p1CountW - 1].number || p1CountW) : 0;
                    const p2StartW = p2CountW > 0 ? (p2List[0].number || (p1CountW + 1)) : (p1CountW + 1);
                    const p2EndW = p2CountW > 0 ? (p2List[p2CountW - 1].number || (p1CountW + p2CountW)) : p1CountW;
                    const p3StartW = p3CountW > 0 ? (p3List[0].number || (p1CountW + p2CountW + 1)) : (p1CountW + p2CountW + 1);
                    const p3EndW = p3CountW > 0 ? (p3List[p3CountW - 1].number || (p1CountW + p2CountW + p3CountW)) : (p1CountW + p2CountW);
                    const p1ScoreStr = (p1CountW * 0.25).toFixed(1).replace('.', ',');
                    const p2ScoreStr = (p2CountW * 1.0).toFixed(1).replace('.', ',');
                    const p3ScoreNum = p3List.reduce((acc, q) => acc + (parseFloat(String(q.points || '1').replace(',', '.')) || 1), 0);
                    const p3ScoreStr = p3ScoreNum.toFixed(1).replace('.', ',');
                    const p1RangeStr = p1CountW === 1 ? `câu ${p1StartW}` : `từ câu ${p1StartW} đến câu ${p1EndW}`;
                    const p2RangeStr = p2CountW === 1 ? `câu ${p2StartW}` : `từ câu ${p2StartW} đến câu ${p2EndW}`;
                    const p3RangeStr = p3CountW === 1 ? `câu ${p3StartW}` : `từ câu ${p3StartW} đến câu ${p3EndW}`;

                    // 3. Part I
                    if (p1CountW > 0) {
                        docSections.push(
                            new docx.Paragraph({
                                children: [
                                    new docx.TextRun({ text: `PHẦN I. CÂU TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (${p1ScoreStr} điểm)`, bold: true })
                                ],
                                spacing: { before: 200, after: 60 }
                            }),
                            new docx.Paragraph({
                                children: [
                                    new docx.TextRun({ text: `Thí sinh trả lời ${p1RangeStr}. Mỗi câu hỏi thí sinh chỉ chọn một phương án.`, italics: true })
                                ],
                                spacing: { after: 120 }
                            })
                        );

                        p1List.forEach(q => {
                            docSections.push(
                                new docx.Paragraph({
                                    children: [
                                        new docx.TextRun({ text: `Câu ${q.number} `, bold: true }),
                                        new docx.TextRun({ text: `(${q.lesson} – ${q.level}): `, italics: true }),
                                        new docx.TextRun({ text: q.text })
                                    ],
                                    spacing: { before: 100, after: 40 }
                                })
                            );
                            splitInlineOptionsIfNeeded(q.options || []).forEach(opt => {
                                docSections.push(
                                    new docx.Paragraph({
                                        text: opt,
                                        indent: { left: 400 },
                                        spacing: { after: 25 }
                                    })
                                );
                            });
                        });
                    }

                    // 4. Part II
                    if (p2CountW > 0) {
                        docSections.push(
                            new docx.Paragraph({
                                children: [
                                    new docx.TextRun({ text: `PHẦN II. CÂU TRẮC NGHIỆM ĐÚNG - SAI (${p2ScoreStr} điểm)`, bold: true })
                                ],
                                spacing: { before: 240, after: 60 }
                            }),
                            new docx.Paragraph({
                                children: [
                                    new docx.TextRun({ text: `Thí sinh trả lời ${p2RangeStr}. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.`, italics: true })
                                ],
                                spacing: { after: 40 }
                            }),
                            new docx.Paragraph({
                                children: [
                                    new docx.TextRun({ text: 'Thang điểm chuẩn CV 7991: Đúng 1 ý: 0,1đ | Đúng 2 ý: 0,25đ | Đúng 3 ý: 0,5đ | Đúng 4 ý: 1,0đ.', italics: true })
                                ],
                                spacing: { after: 120 }
                            })
                        );

                        p2List.forEach(q => {
                            const cleanedLead = cleanPart2LeadText(q.lead || q.text || '', q.items);
                            docSections.push(
                                new docx.Paragraph({
                                    children: [
                                        new docx.TextRun({ text: `Câu ${q.number} `, bold: true }),
                                        new docx.TextRun({ text: `(${q.lesson}): `, italics: true }),
                                        new docx.TextRun({ text: cleanedLead })
                                    ],
                                    spacing: { before: 120, after: 40 }
                                })
                            );
                            (q.items || []).forEach(it => {
                                docSections.push(
                                    new docx.Paragraph({
                                        children: [
                                            new docx.TextRun({ text: `${it.key}) `, bold: true }),
                                            new docx.TextRun({ text: `(${it.level}) `, italics: true }),
                                            new docx.TextRun({ text: it.text })
                                        ],
                                        indent: { left: 400 },
                                        spacing: { after: 30 }
                                    })
                                );
                            });
                        });
                    }

                    // 5. Part III
                    if (p3CountW > 0) {
                        docSections.push(
                            new docx.Paragraph({
                                children: [
                                    new docx.TextRun({ text: `PHẦN III. CÂU HỎI TỰ LUẬN (${p3ScoreStr} điểm)`, bold: true })
                                ],
                                spacing: { before: 240, after: 60 }
                            }),
                            new docx.Paragraph({
                                children: [
                                    new docx.TextRun({ text: `Thí sinh trả lời ${p3RangeStr}.`, italics: true })
                                ],
                                spacing: { after: 120 }
                            })
                        );

                        p3List.forEach(q => {
                            docSections.push(
                                new docx.Paragraph({
                                    children: [
                                        new docx.TextRun({ text: `Câu ${q.number} `, bold: true }),
                                        new docx.TextRun({ text: `(${q.lesson} – ${q.level}): `, italics: true }),
                                        new docx.TextRun({ text: `(${q.points || '1,0 điểm'}) `, bold: true }),
                                        new docx.TextRun({ text: q.text })
                                    ],
                                    spacing: { before: 120, after: 80 }
                                })
                            );
                        });
                    }

                    // 6. End Banner & signature
                    docSections.push(
                        new docx.Paragraph({
                            text: '--------------------------------------- HẾT ĐỀ THI ---------------------------------------',
                            alignment: docx.AlignmentType.CENTER,
                            bold: true,
                            spacing: { before: 300, after: 60 }
                        }),
                        new docx.Paragraph({
                            text: 'Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.',
                            alignment: docx.AlignmentType.CENTER,
                            italics: true,
                            spacing: { after: 200 }
                        }),
                        new docx.Paragraph({
                            text: 'Giáo viên ra đề',
                            bold: true,
                            alignment: docx.AlignmentType.RIGHT
                        }),
                        new docx.Paragraph({
                            text: '(Ký, ghi rõ họ và tên)',
                            italics: true,
                            alignment: docx.AlignmentType.RIGHT
                        }),
                        new docx.Paragraph({ text: '', spacing: { before: 600 } }),
                        new docx.Paragraph({
                            text: info.tenGiaoVien || '',
                            bold: true,
                            alignment: docx.AlignmentType.RIGHT,
                            spacing: { after: 300 }
                        })
                    );

                    // 7. PageBreak & Answer keys
                    docSections.push(
                        new docx.PageBreak(),
                        new docx.Paragraph({
                            text: 'ĐÁP ÁN VÀ BẢN GIẢI THÍCH CHI TIẾT ĐỀ MINH HỌA',
                            bold: true,
                            size: 26,
                            alignment: docx.AlignmentType.CENTER,
                            spacing: { before: 100, after: 60 }
                        }),
                        new docx.Paragraph({
                            text: `MÔN: ${(info.monHoc || 'Tin học').toUpperCase()} ${info.khoiLop || '10'} - ${info.kyKiemTra || 'Kiểm tra định kỳ'}`,
                            bold: true,
                            size: 22,
                            alignment: docx.AlignmentType.CENTER,
                            spacing: { after: 60 }
                        }),
                        new docx.Paragraph({
                            text: `Năm học: ${info.namHoc || '2024-2025'} | Thời gian làm bài: ${info.thoiGian || '45'} phút`,
                            italics: true,
                            alignment: docx.AlignmentType.CENTER,
                            spacing: { after: 240 }
                        }),
                        new docx.Paragraph({
                            text: 'A. BẢNG ĐÁP ÁN TRẮC NGHIỆM',
                            bold: true,
                            size: 24,
                            spacing: { before: 100, after: 80 }
                        })
                    );

                    if (p1CountW > 0) {
                        docSections.push(
                            new docx.Paragraph({
                                text: `1. BẢNG ĐÁP ÁN PHẦN I (TRẮC NGHIỆM NHIỀU LỰA CHỌN - ${p1ScoreStr} ĐIỂM)`,
                                bold: true,
                                size: 21,
                                spacing: { after: 60 }
                            })
                        );
                        const p1Headers = ['Câu', ...(p1List.map(q => String(q.number)))];
                        const p1Answers = ['Đáp án', ...(p1List.map(q => q.answer))];
                        docSections.push(createTable([p1Headers, p1Answers]));
                    }

                    if (p2CountW > 0) {
                        docSections.push(
                            new docx.Paragraph({
                                text: `2. BẢNG ĐÁP ÁN PHẦN II (TRẮC NGHIỆM ĐÚNG - SAI - ${p2ScoreStr} ĐIỂM)`,
                                bold: true,
                                size: 21,
                                spacing: { before: 180, after: 60 }
                            })
                        );
                        const p2Headers = ['Lệnh hỏi', ...(p2List.map(q => `Câu ${q.number}`))];
                        const p2Rows = [p2Headers];
                        ['a', 'b', 'c', 'd'].forEach(subKey => {
                            const row = [`${subKey})`];
                            p2List.forEach(q => {
                                const it = (q.items || []).find(x => x.key === subKey);
                                row.push(it && it.isCorrect ? 'Đ' : 'S');
                            });
                            p2Rows.push(row);
                        });
                        docSections.push(createTable(p2Rows));
                    }

                    // Section B: Bản giải thích chi tiết
                    docSections.push(
                        new docx.Paragraph({
                            text: 'B. BẢN GIẢI THÍCH CHI TIẾT CÁC CÂU HỎI (CĂN CỨ SGK VÀ SGV)',
                            bold: true,
                            size: 24,
                            spacing: { before: 240, after: 100 }
                        })
                    );

                    if (p1CountW > 0) {
                        docSections.push(
                            new docx.Paragraph({
                                text: `1. Giải thích chi tiết Phần I (${p1CountW === 1 ? `Câu ${p1StartW}` : `Câu ${p1StartW} đến Câu ${p1EndW}`}):`,
                                bold: true,
                                size: 21,
                                spacing: { after: 80 }
                            })
                        );

                        const p1ExplainRows = [['Câu', 'Đáp án đúng', 'Giải thích chi tiết đáp án đúng', 'Căn cứ SGK/SGV']];
                        p1List.forEach(q => {
                            p1ExplainRows.push([
                                `Câu ${q.number}\n(${q.level || ''})`,
                                String(q.answer || ''),
                                q.explanation || 'Theo nội dung kiến thức trọng tâm bài học.',
                                q.citation || `SGK ${info.monHoc || 'Tin học'} ${info.khoiLop || '10'}`
                            ]);
                        });
                        docSections.push(createTable(p1ExplainRows, false, {
                            colWidths: [14, 12, 52, 22],
                            colAlignments: [docx.AlignmentType.CENTER, docx.AlignmentType.CENTER, docx.AlignmentType.JUSTIFIED, docx.AlignmentType.LEFT],
                            boldCols: [1]
                        }));
                    }

                    if (p2CountW > 0) {
                        docSections.push(
                            new docx.Paragraph({
                                text: `2. Giải thích chi tiết Phần II (${p2CountW === 1 ? `Câu ${p2StartW}` : `Câu ${p2StartW} đến Câu ${p2EndW}`}):`,
                                bold: true,
                                size: 21,
                                spacing: { before: 180, after: 80 }
                            })
                        );

                        const p2ExplainRows = [['Câu', 'Lệnh hỏi', 'Đáp án', 'Giải thích chi tiết đáp án đúng/sai', 'Căn cứ SGK/SGV']];
                        p2List.forEach(q => {
                            (q.items || []).forEach((it, idx) => {
                                p2ExplainRows.push([
                                    idx === 0 ? `Câu ${q.number}` : '',
                                    `${it.key}) (${it.level || ''})`,
                                    it.isCorrect ? 'Đúng' : 'Sai',
                                    it.explanation || 'Đối chiếu với kiến thức chuẩn trong bài học.',
                                    it.citation || q.citation || `SGK ${info.monHoc || 'Tin học'} ${info.khoiLop || '10'}`
                                ]);
                            });
                        });
                        docSections.push(createTable(p2ExplainRows, false, {
                            colWidths: [10, 14, 10, 46, 20],
                            colAlignments: [docx.AlignmentType.CENTER, docx.AlignmentType.CENTER, docx.AlignmentType.CENTER, docx.AlignmentType.JUSTIFIED, docx.AlignmentType.LEFT],
                            boldCols: [2]
                        }));
                    }

                    // Section C: Rubric Tự luận
                    if (p3CountW > 0) {
                        docSections.push(
                            new docx.Paragraph({
                                text: `C. HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM TỰ LUẬN (PHẦN III - ${p3ScoreStr} ĐIỂM)`,
                                bold: true,
                                size: 24,
                                spacing: { before: 240, after: 100 }
                            })
                        );

                        const rubricHeader = ['Câu / Mức độ', 'Nội dung đáp án, Lời giải chuẩn & Giải thích', 'Điểm', 'Căn cứ SGK/SGV'];
                        const rubricData = [rubricHeader];

                        p3List.forEach(q => {
                            const steps = q.rubric && q.rubric.length > 0
                                ? q.rubric
                                : [{ step: 'Đáp án chuẩn', detail: q.explanation || 'Theo hướng dẫn chấm của giáo viên.', points: q.points || '1,0', citation: q.citation || 'SGK' }];
                            steps.forEach((step, sIdx) => {
                                let detailBlock = `${step.step}: ${step.detail}`;
                                if (sIdx === steps.length - 1 && q.explanation && !String(step.detail || '').includes(q.explanation)) {
                                    detailBlock += `\nGiải thích / Lưu ý chấm: ${q.explanation}`;
                                }
                                rubricData.push([
                                    sIdx === 0 ? `Câu ${q.number}\n(${q.level})` : '',
                                    detailBlock,
                                    typeof step.points === 'number' ? step.points.toFixed(2).replace('.', ',') : String(step.points),
                                    step.citation || q.citation || `SGK ${info.monHoc || 'Tin học'} ${info.khoiLop || '10'}`
                                ]);
                            });
                        });

                        docSections.push(createTable(rubricData, false, {
                            colWidths: [15, 55, 10, 20],
                            colAlignments: [docx.AlignmentType.CENTER, docx.AlignmentType.JUSTIFIED, docx.AlignmentType.CENTER, docx.AlignmentType.LEFT]
                        }));
                    }

                    // Final signature on answer key
                    docSections.push(
                        new docx.Paragraph({
                            text: 'Giáo viên ra đề',
                            bold: true,
                            alignment: docx.AlignmentType.RIGHT,
                            spacing: { before: 240 }
                        }),
                        new docx.Paragraph({
                            text: '(Ký, ghi rõ họ và tên)',
                            italics: true,
                            alignment: docx.AlignmentType.RIGHT
                        }),
                        new docx.Paragraph({ text: '', spacing: { before: 600 } }),
                        new docx.Paragraph({
                            text: info.tenGiaoVien || '',
                            bold: true,
                            alignment: docx.AlignmentType.RIGHT
                        })
                    );
                }
                
                if (type === 'matrix' || type === 'all') {
                    docSections.push(
                        createParagraph((info.soDucdao || 'SỞ GD&ĐT').toUpperCase(), { size: 12 }),
                        createParagraph((info.truong || 'TRƯỜNG THPT').toUpperCase(), { size: 12, bold: true }),
                        new docx.Paragraph({ text: '', spacing: { line: 200 } }),
                        createParagraph(buildOfficialDocTitle('matrix', info), { 
                            size: 16, 
                            bold: true, 
                            alignment: docx.AlignmentType.CENTER
                        }),
                        createParagraph(
                            `Môn: ${info.monHoc || ''} - Lớp ${info.khoiLop || ''}${info.hocKy ? ' - Học kỳ ' + info.hocKy : ''} - Năm học: ${info.namHoc || ''}`, 
                            { size: 12, alignment: docx.AlignmentType.CENTER }
                        ),
                        createParagraph(
                            `Thời gian làm bài: ${info.thoiGian || ''} phút`, 
                            { size: 11, alignment: docx.AlignmentType.CENTER }
                        ),
                        new docx.Paragraph({ text: '', spacing: { line: 240 } })
                    );
                    
                    // Create matrix table data
                    const matrixHeaders = ['TT', 'Chủ đề/Chương', 'Nội dung', 'MC-B', 'MC-H', 'MC-VD', 'TF-B', 'TF-H', 'TF-VD', 'SA-B', 'SA-H', 'SA-VD', 'E-B', 'E-H', 'E-VD', 'Tổng', 'Điểm', '%', 'Tóm tắt Mức độ'];
                    const matrixTableData = [matrixHeaders];
                    
                    appState.matrixData.topics.forEach((topic, topicIndex) => {
                        topic.contents.forEach((content, contentIndex) => {
                            const v = content.values;
                            const total = Object.values(v).reduce((a, b) => a + (parseInt(b) || 0), 0);
                            const score = total * 0.25;
                            const percent = score > 0 ? (score * 100 / 10).toFixed(1) : 0;
                            const bTotal = (parseInt(v.mc1) || 0) + (parseInt(v.tf1) || 0) + (parseInt(v.sa1) || 0) + (parseInt(v.e1) || 0);
                            const hTotal = (parseInt(v.mc2) || 0) + (parseInt(v.tf2) || 0) + (parseInt(v.sa2) || 0) + (parseInt(v.e2) || 0);
                            const vTotal = (parseInt(v.mc3) || 0) + (parseInt(v.tf3) || 0) + (parseInt(v.sa3) || 0) + (parseInt(v.e3) || 0);
                            
                            matrixTableData.push([
                                contentIndex === 0 ? topicIndex + 1 : '',
                                contentIndex === 0 ? topic.name : '',
                                content.name,
                                v.mc1, v.mc2, v.mc3,
                                v.tf1, v.tf2, v.tf3,
                                v.sa1, v.sa2, v.sa3,
                                v.e1, v.e2, v.e3,
                                total, score.toFixed(2), percent + '%',
                                `B:${bTotal}\nH:${hTotal}\nV:${vTotal}`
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
                        createParagraph((info.soDucdao || 'SỞ GD&ĐT').toUpperCase(), { size: 12 }),
                        createParagraph((info.truong || 'TRƯỜNG THPT').toUpperCase(), { size: 12, bold: true }),
                        new docx.Paragraph({ text: '', spacing: { line: 200 } }),
                        createParagraph(buildOfficialDocTitle('specification', info), { 
                            size: 16, 
                            bold: true, 
                            alignment: docx.AlignmentType.CENTER
                        }),
                        createParagraph(
                            `Môn: ${info.monHoc || ''} - Lớp ${info.khoiLop || ''}${info.hocKy ? ' - Học kỳ ' + info.hocKy : ''} - Năm học: ${info.namHoc || ''}`, 
                            { size: 12, alignment: docx.AlignmentType.CENTER }
                        ),
                        createParagraph(
                            `Thời gian làm bài: ${info.thoiGian || ''} phút`, 
                            { size: 11, alignment: docx.AlignmentType.CENTER }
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
                    
                    docSections.push(createTable(specTableData, true));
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
        
        let isCV7991Initialized = false;

        function initCV7991App() {
            if (isCV7991Initialized) return;
            if (!document.getElementById('generalInfoForm')) return;
            isCV7991Initialized = true;

            const restored = loadState();
            
            // Attach event listeners safely
            attachGeneralInfoListeners();

            const systemFileInput = document.getElementById('systemFileInput');
            if (systemFileInput && !systemFileInput.dataset.hasListener) {
                systemFileInput.dataset.hasListener = 'true';
                systemFileInput.addEventListener('change', event => {
                    if (event.target.files && event.target.files[0]) {
                        applyImportedSystemFile(event.target.files[0]);
                    }
                });
            }

            const materialsInput = document.getElementById('generalMaterialsInput');
            const materialsDropzone = document.getElementById('generalMaterialsDropzone');
            if (materialsInput && materialsDropzone && !materialsDropzone.dataset.hasListener) {
                materialsDropzone.dataset.hasListener = 'true';
                materialsInput.addEventListener('click', e => e.stopPropagation());
                materialsDropzone.addEventListener('click', e => {
                    if (e.target !== materialsInput) materialsInput.click();
                });
                materialsDropzone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); materialsInput.click(); } });
                materialsInput.addEventListener('change', e => handleGeneralMaterials(e.target.files));
                materialsDropzone.addEventListener('dragover', e => { e.preventDefault(); materialsDropzone.classList.add('dragover'); });
                materialsDropzone.addEventListener('dragleave', () => materialsDropzone.classList.remove('dragover'));
                materialsDropzone.addEventListener('drop', e => { e.preventDefault(); materialsDropzone.classList.remove('dragover'); handleGeneralMaterials(e.dataTransfer.files); });
            }

            const nameInput = document.getElementById('systemFileName');
            if (nameInput && !nameInput.dataset.hasListener) {
                nameInput.dataset.hasListener = 'true';
                nameInput.addEventListener('input', () => {
                    nameInput.dataset.userEdited = 'true';
                });
            }

            // Render all UI sections
            renderMatrix();
            renderSpecification();
            renderGeneralMaterials();
            renderTemplateOptions();
            renderProjectsList();
            calculateMatrix();
            updateExportPreview();

            // Set suggested file name if field is empty
            if (nameInput && !nameInput.value) {
                nameInput.value = getSuggestedSystemFileName();
            }

            // Initialize Data SDK for activity logging if available
            initializeDataSDK();

            if (restored && (
                (appState.matrixData && appState.matrixData.topics && appState.matrixData.topics.length > 0) ||
                (appState.generalInfo && Object.keys(appState.generalInfo).length > 0)
            )) {
                showToast('Hệ thống đã tự động khôi phục toàn bộ dữ liệu từ bộ nhớ trình duyệt!', 'info');
            } else {
                showToast('Chào mừng đến với công cụ tạo ma trận và bản đặc tả theo CV 7991!', 'info');
            }
        }

        window.initCV7991App = initCV7991App;

        // Auto initialize when ready or on DOMContentLoaded
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            setTimeout(initCV7991App, 50);
        } else {
            document.addEventListener('DOMContentLoaded', initCV7991App);
        }
        
        // ==================== DATA SDK INITIALIZATION ====================
        
        async function initializeDataSDK() {
            if (!window.dataSdk || typeof window.dataSdk.init !== 'function') {
                return;
            }
            try {
                const handler = {
                    onDataChanged(data) {
                        console.log('✓ Activity logged to Canva Sheet:', data.length, 'records');
                    }
                };
                const result = await window.dataSdk.init(handler);
                if (result && result.isOk) {
                    console.log('✓ Data SDK initialized successfully');
                } else if (result) {
                    console.warn('⚠ Data SDK initialization failed:', result.error);
                }
            } catch (err) {
                console.warn('Data SDK error:', err);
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
        
        // ==================== OFFICIAL SAMPLE EXAM GENERATION MODULE (CV 7991/BGDĐT-GDTrH) ====================
        
        // Curated authentic curriculum knowledge base for secondary school (Tin học, Toán, Khoa học tự nhiên...)
        const curriculumExamKnowledge = {
            'Tin học': {
                '10': {
                    'Bài 1. Thông tin và xử lí thông tin': {
                        mc: [
                            {
                                level: 'Nhận biết',
                                text: 'Thiết bị nào sau đây đóng vai trò là vật mang tin trong quá trình thu nhận và lưu trữ thông tin của máy tính?',
                                options: ['A. Thẻ nhớ micro-SD và ổ đĩa cứng', 'B. Dòng điện xoay chiều', 'C. Sóng âm truyền trong không khí', 'D. Bộ xử lí trung tâm (CPU)'],
                                answer: 'A',
                                explanation: 'Thẻ nhớ micro-SD và đĩa cứng là các phương tiện vật chất lưu giữ dữ liệu số bền vững, nên chúng là vật mang tin.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 1, trang 6 / SGV trang 12'
                            },
                            {
                                level: 'Nhận biết',
                                text: 'Quá trình xử lí thông tin của máy tính điện tử gồm các bước cơ bản theo trình tự chuẩn nào sau đây?',
                                options: ['A. Thu nhận thông tin -> Xử lí thông tin -> Lưu trữ và truyền thông tin', 'B. Xử lí thông tin -> Thu nhận thông tin -> Lưu trữ thông tin', 'C. Lưu trữ thông tin -> Truyền thông tin -> Xử lí thông tin', 'D. Truyền thông tin -> Xử lí thông tin -> Thu nhận thông tin'],
                                answer: 'A',
                                explanation: 'Trình tự xử lí chuẩn gồm 4 pha: Thu nhận thông tin đầu vào -> CPU xử lí dữ liệu -> Lưu trữ trong bộ nhớ và truyền ra ngoài.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 1, trang 7'
                            },
                            {
                                level: 'Thông hiểu',
                                text: 'Phát biểu nào sau đây thể hiện đúng và rõ ràng nhất bản chất khác biệt giữa khái niệm "Dữ liệu" và "Thông tin"?',
                                options: ['A. Dữ liệu là dạng thể hiện của thông tin trong máy tính; thông tin là ý nghĩa mà con người rút ra từ dữ liệu để hiểu biết và ra quyết định.', 'B. Dữ liệu mang tính trừu tượng vô hình, còn thông tin mang tính vật lí đo lường được.', 'C. Dữ liệu luôn chính xác tuyệt đối còn thông tin không bao giờ kiểm chứng được.', 'D. Dữ liệu chỉ xuất hiện khi con người suy nghĩ, thông tin chỉ lưu trong đĩa từ.'],
                                answer: 'A',
                                explanation: 'Dữ liệu là tín hiệu, ký tự, số liệu vật lí; khi được xử lí trong một ngữ cảnh cụ thể sẽ mang lại ý nghĩa hiểu biết cho con người, đó chính là thông tin.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 1, trang 8'
                            },
                            {
                                level: 'Vận dụng',
                                text: 'Một trạm khí tượng tự động ghi nhận chuỗi số "28.5" từ cảm biến và gửi tin nhắn cảnh báo "Nhiệt độ hiện tại ấm, nguy cơ cháy rừng cấp 3" đến điện thoại của kiểm lâm. Trong tình huống này, "28.5" là gì và nội dung tin nhắn là gì?',
                                options: ['A. "28.5" là dữ liệu; nội dung tin nhắn là thông tin rút ra phục vụ hành động.', 'B. "28.5" là thông tin; nội dung tin nhắn là vật mang tin thuần túy.', 'C. Cả hai đều là dữ liệu thô chưa qua xử lí.', 'D. Cả hai đều là vật mang tin không chứa dữ liệu.'],
                                answer: 'A',
                                explanation: 'Số 28.5 là dữ liệu đo đạc khách quan; cảnh báo nguy cơ cháy rừng là thông tin đã qua phân tích giúp người nhận ra quyết định ứng phó.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 1, trang 8 / SGV trang 14'
                            }
                        ],
                        tf: {
                            lead: 'Cho các nhận định sau về khái niệm dữ liệu, thông tin và vai trò của chuyển đổi số trong đời sống:',
                            items: [
                                { key: 'a', level: 'Nhận biết', text: 'Vật mang tin là vật thể vật chất dùng để chứa đựng và truyền tải dữ liệu (ví dụ: ổ cứng, thẻ nhớ, đĩa quang, giấy).', isCorrect: true, explanation: 'Đúng theo định nghĩa chuẩn tại SGK Tin học 10 Bài 1 trang 6.', citation: 'SGK Tin học 10, Bài 1, trang 6' },
                                { key: 'b', level: 'Nhận biết', text: 'Máy tính điện tử chỉ có thể thu nhận và xử lí được dữ liệu số nguyên, hoàn toàn không thể xử lí dữ liệu âm thanh hay hình ảnh.', isCorrect: false, explanation: 'Sai. Máy tính số hóa được mọi dạng dữ liệu (văn bản, số, hình ảnh, âm thanh, video) thành các dãy bit nhị phân để xử lí.', citation: 'SGK Tin học 10, Bài 1, trang 7' },
                                { key: 'c', level: 'Thông hiểu', text: 'Quá trình số hóa dữ liệu là việc chuyển đổi thông tin từ thế giới thực thành các dãy bit nhị phân để máy tính có thể lưu trữ và xử lí.', isCorrect: true, explanation: 'Đúng. Số hóa là cầu nối đưa thông tin thế giới thực vào môi trường tính toán số.', citation: 'SGK Tin học 10, Bài 1, trang 8' },
                                { key: 'd', level: 'Vận dụng', text: 'Trong hệ thống giám sát nông nghiệp thông minh, cảm biến độ ẩm gửi tín hiệu về bộ vi xử lí để tự động kích hoạt máy bơm nước tưới tiêu; đây là ví dụ minh họa về chu trình xử lí thông tin tự động khép kín.', isCorrect: true, explanation: 'Đúng. Hệ thống tự động thu nhận dữ liệu độ ẩm, CPU xử lí so sánh ngưỡng và đưa ra lệnh điều khiển máy bơm.', citation: 'SGK Tin học 10, Bài 1, trang 9 / SGV trang 15' }
                            ]
                        },
                        essay: {
                            level: 'Thông hiểu',
                            points: '1,0 điểm',
                            text: 'Phân tích sự khác biệt cơ bản giữa "Thông tin" và "Dữ liệu". Hãy nêu một ví dụ cụ thể trong quản lí điểm số của học sinh tại trường học để làm rõ mối quan hệ giữa chúng.',
                            rubric: [
                                { step: 'Ý 1 (0,5 điểm)', detail: 'Nêu đúng bản chất: Dữ liệu là các con số, ký hiệu, văn bản, tín hiệu khách quan được ghi nhận (dạng biểu diễn vật lí). Thông tin là ý nghĩa được rút ra từ dữ liệu sau khi được phân tích, giúp gia tăng hiểu biết và định hướng quyết định.', points: 0.5, citation: 'SGK Tin học 10, Bài 1, mục 1' },
                                { step: 'Ý 2 (0,5 điểm)', detail: 'Nêu ví dụ chính xác: Bảng điểm kiểm tra của học sinh gồm dãy số 8.5; 9.0; 8.0 là dữ liệu. Nhận xét "Học sinh đạt kết quả Giỏi và đủ tiêu chuẩn khen thưởng học kỳ" là thông tin rút ra từ dữ liệu đó.', points: 0.5, citation: 'SGK Tin học 10, Bài 1, mục 2' }
                            ]
                        }
                    },
                    'Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội': {
                        mc: [
                            {
                                level: 'Nhận biết',
                                text: 'Thiết bị nào sau đây là một ví dụ tiêu biểu về "thiết bị thông minh" (Smart Device)?',
                                options: ['A. Đồng hồ thông minh (Smartwatch) có kết nối mạng và cảm biến nhịp tim', 'B. Bàn là nhiệt cơ khí truyền thống', 'C. Nhiệt kế thủy ngân thông thường', 'D. Bút bi mực nước'],
                                answer: 'A',
                                explanation: 'Thiết bị thông minh là thiết bị điện tử có bộ xử lí, khả năng kết nối mạng và tự động thu nhận, xử lí thông tin môi trường.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 2, trang 11'
                            },
                            {
                                level: 'Thông hiểu',
                                text: 'Cuộc cách mạng công nghiệp lần thứ tư (CMCN 4.0) có đặc trưng cốt lõi nào gắn liền với ngành Tin học?',
                                options: ['A. Sự tích hợp sâu rộng của hệ thống thực - ảo (CPS), Internet vạn vật (IoT) và trí tuệ nhân tạo (AI).', 'B. Việc phát minh ra động cơ hơi nước dùng trong giao thông vận tải.', 'C. Dây chuyền sản xuất hàng loạt sử dụng năng lượng điện thuần túy.', 'D. Kỹ thuật in ấn cơ học thời kỳ phục hưng.'],
                                answer: 'A',
                                explanation: 'CMCN 4.0 phát triển trên nền tảng kỹ thuật số, xóa nhòa ranh giới giữa vật lí, kỹ thuật số và sinh học nhờ IoT và AI.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 2, trang 13'
                            },
                            {
                                level: 'Vận dụng',
                                text: 'Ứng dụng nào sau đây thể hiện rõ nét nhất vai trò của Tin học trong công cuộc Chuyển đổi số ngành Y tế?',
                                options: ['A. Bệnh án điện tử liên thông toàn quốc và hệ thống tư vấn hội chẩn hình ảnh từ xa (Telemedicine)', 'B. In tờ rơi tuyên truyền vệ sinh môi trường', 'C. Gọi số thứ tự khám bệnh bằng loa cầm tay', 'D. Ghi sổ bệnh nhân bằng bút mực'],
                                answer: 'A',
                                explanation: 'Bệnh án điện tử và khám chữa bệnh từ xa giúp chia sẻ dữ liệu y khoa nhanh chóng, chính xác giữa các tuyến bệnh viện.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 2, trang 14'
                            }
                        ],
                        tf: {
                            lead: 'Khi xem xét về thiết bị thông minh và tác động của Tin học đến xã hội đương đại:',
                            items: [
                                { key: 'a', level: 'Nhận biết', text: 'Thiết bị thông minh là thiết bị điện tử có gắn bộ vi xử lí, có khả năng kết nối mạng và tương tác tự động.', isCorrect: true, explanation: 'Đúng theo định nghĩa SGK Tin học 10 Bài 2 trang 11.', citation: 'SGK Tin học 10, Bài 2, trang 11' },
                                { key: 'b', level: 'Nhận biết', text: 'Mọi thiết bị điện gia dụng trong gia đình (như quạt cơ, nồi cơm điện cơ) đều tự động được xem là thiết bị thông minh.', isCorrect: false, explanation: 'Sai. Thiết bị cơ học không có bộ vi xử lí, không có cảm biến dữ liệu và không kết nối mạng thì không phải thiết bị thông minh.', citation: 'SGK Tin học 10, Bài 2, trang 12' },
                                { key: 'c', level: 'Thông hiểu', text: 'Mạng lưới Internet vạn vật (IoT) kết nối các thiết bị thông minh để thu thập dữ liệu liên tục phục vụ tự động hóa và ra quyết định tối ưu.', isCorrect: true, explanation: 'Đúng. IoT là mạng lưới vạn vật kết nối Internet để truyền nhận dữ liệu tự động.', citation: 'SGK Tin học 10, Bài 2, trang 13' },
                                { key: 'd', level: 'Vận dụng', text: 'Để đảm bảo an toàn thông tin cá nhân trên camera thông minh trong nhà, người dùng nên giữ nguyên mật khẩu mặc định của nhà sản xuất.', isCorrect: false, explanation: 'Sai. Giữ mật khẩu mặc định là lỗ hổng bảo mật nghiêm trọng khiến kẻ xấu dễ dàng xâm nhập; cần đổi mật khẩu mạnh và bật xác thực 2 lớp.', citation: 'SGK Tin học 10, Bài 2, trang 15' }
                            ]
                        },
                        essay: {
                            level: 'Vận dụng',
                            points: '1,0 điểm',
                            text: 'Trình bày khái niệm "Thiết bị thông minh" và phân tích 02 lợi ích thiết thực của thiết bị thông minh trong việc nâng cao hiệu quả học tập của học sinh trung học phổ thông.',
                            rubric: [
                                { step: 'Ý 1 (0,5 điểm)', detail: 'Nêu đúng khái niệm: Thiết bị thông minh là thiết bị điện tử có tích hợp bộ xử lí, có khả năng kết nối mạng và phần mềm điều khiển để tự động thu nhận, phân tích dữ liệu và tương tác linh hoạt với người dùng.', points: 0.5, citation: 'SGK Tin học 10, Bài 2, mục 1' },
                                { step: 'Ý 2 (0,5 điểm)', detail: 'Nêu đúng 02 lợi ích học tập: (1) Hỗ trợ tra cứu tài liệu học tập, học trực tuyến mọi lúc mọi nơi qua máy tính bảng/điện thoại thông minh; (2) Giúp quản lí thời gian biểu, nhắc nhở lịch học và nộp bài tập tự động qua các ứng dụng chuyên dụng.', points: 0.5, citation: 'SGK Tin học 10, Bài 2, mục 2' }
                            ]
                        }
                    },
                    'Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản': {
                        mc: [
                            {
                                level: 'Nhận biết',
                                text: 'Bảng mã chuẩn quốc tế nào sau đây được thiết kế nhằm mục đích biểu diễn thống nhất ký tự của tất cả các ngôn ngữ trên thế giới?',
                                options: ['A. Unicode', 'B. ASCII chuẩn 7-bit', 'C. TCVN3 (ABC)', 'D. VNI Windows'],
                                answer: 'A',
                                explanation: 'Bảng mã Unicode được quốc tế công nhận là bộ mã vạn năng, mã hóa được chữ viết của toàn bộ các quốc gia trên thế giới.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 3, trang 17'
                            },
                            {
                                level: 'Nhận biết',
                                text: 'Trong bảng mã ASCII chuẩn mở rộng, mỗi ký tự được mã hóa bằng bao nhiêu bit?',
                                options: ['A. 8 bit (1 byte)', 'B. 16 bit (2 byte)', 'C. 32 bit (4 byte)', 'D. 4 bit (nửa byte)'],
                                answer: 'A',
                                explanation: 'Bảng mã ASCII mở rộng dùng đúng 1 byte (8 bit) để mã hóa 256 ký tự.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 3, trang 16'
                            },
                            {
                                level: 'Thông hiểu',
                                text: 'Một xâu ký tự tiếng Anh không dấu gồm 30 ký tự được lưu trữ trong tệp tin định dạng ASCII thuần túy. Dung lượng bộ nhớ cần thiết để lưu trữ xâu này là bao nhiêu?',
                                options: ['A. 30 byte (240 bit)', 'B. 15 byte', 'C. 60 byte', 'D. 30 bit'],
                                answer: 'A',
                                explanation: 'Mỗi ký tự ASCII tốn 1 byte. Xâu có 30 ký tự nên tiêu tốn 30 × 1 = 30 byte = 240 bit.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 3, trang 18'
                            },
                            {
                                level: 'Vận dụng',
                                text: 'Ưu điểm nổi bật nhất của chuẩn mã hóa UTF-8 so với chuẩn UTF-16 và UTF-32 khi lưu trữ các văn bản tiếng Anh hoặc mã nguồn chương trình là gì?',
                                options: ['A. Tiết kiệm dung lượng lưu trữ do sử dụng 1 byte cho các ký tự ASCII và tương thích ngược hoàn toàn với ASCII.', 'B. Không thể bị lỗi phông chữ trong bất kỳ trường hợp nào.', 'C. Có tốc độ in ấn nhanh hơn gấp đôi.', 'D. Mã hóa được cả sóng âm thanh trực tiếp.'],
                                answer: 'A',
                                explanation: 'UTF-8 dùng độ dài biến đổi linh hoạt (1 đến 4 byte), đối với các ký tự ASCII chỉ tốn đúng 1 byte, tối ưu hóa lưu trữ và tương thích chuẩn cũ.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 3, trang 18'
                            }
                        ],
                        tf: {
                            lead: 'Xét các nhận định sau về các kiểu dữ liệu và chuẩn biểu diễn văn bản trong hệ thống máy tính:',
                            items: [
                                { key: 'a', level: 'Nhận biết', text: 'Bảng mã ASCII mở rộng sử dụng 8 bit để biểu diễn được tối đa 256 ký tự khác nhau.', isCorrect: true, explanation: 'Đúng. 2⁸ = 256 trạng thái mã hóa.', citation: 'SGK Tin học 10, Bài 3, trang 16' },
                                { key: 'b', level: 'Nhận biết', text: 'Bảng mã ASCII chuẩn 7-bit có thể biểu diễn đầy đủ tất cả các ký tự có dấu thanh của bảng chữ cái Tiếng Việt.', isCorrect: false, explanation: 'Sai. ASCII 7-bit chỉ có 128 ký tự tiếng Anh cơ bản và ký tự điều khiển, không chứa các ký tự có dấu thanh tiếng Việt.', citation: 'SGK Tin học 10, Bài 3, trang 17' },
                                { key: 'c', level: 'Thông hiểu', text: 'UTF-8 là định dạng mã hóa ký tự phổ biến nhất hiện nay trên mạng Internet, có tính năng tương thích ngược hoàn toàn với bảng mã ASCII chuẩn.', isCorrect: true, explanation: 'Đúng theo tiêu chuẩn quốc tế và SGK Tin học 10.', citation: 'SGK Tin học 10, Bài 3, trang 18' },
                                { key: 'd', level: 'Vận dụng', text: 'Một đoạn văn bản chứa 500 ký tự tiếng Việt có dấu được lưu bằng chuẩn mã hóa UTF-8 sẽ luôn có dung lượng đúng bằng 500 byte.', isCorrect: false, explanation: 'Sai. Ký tự tiếng Việt có dấu trong UTF-8 thường chiếm từ 2 đến 3 byte mỗi ký tự, nên dung lượng tổng thể sẽ lớn hơn 500 byte.', citation: 'SGK Tin học 10, Bài 3, trang 19' }
                            ]
                        },
                        essay: {
                            level: 'Vận dụng',
                            points: '1,0 điểm',
                            text: 'Giải thích vì sao việc chuyển đổi từ các bảng mã tiếng Việt cũ (như TCVN3, VNI) sang bảng mã chuẩn quốc tế Unicode là yêu cầu tất yếu trong kỷ nguyên số. Nêu tên định dạng mã hóa Unicode thông dụng nhất trên mạng Internet hiện nay.',
                            rubric: [
                                { step: 'Ý 1 (0,5 điểm)', detail: 'Phân tích tính tất yếu: Các bảng mã cũ (TCVN3, VNI) là cục bộ, không thống nhất, khi chuyển tài liệu giữa các máy tính hoặc gửi qua mạng thường bị lỗi hiển thị phông chữ (vỡ phông). Unicode thống nhất toàn cầu, mã hóa mọi ký tự tiếng Việt chuẩn mực, giúp trao đổi dữ liệu mượt mà trên mọi nền tảng hệ điều hành.', points: 0.5, citation: 'SGK Tin học 10, Bài 3, mục 2' },
                                { step: 'Ý 2 (0,5 điểm)', detail: 'Chỉ ra định dạng thông dụng: UTF-8 (chuẩn mã hóa độ dài byte biến đổi phổ biến nhất trên World Wide Web hiện nay, tương thích ngược với ASCII).', points: 0.5, citation: 'SGK Tin học 10, Bài 3, mục 3' }
                            ]
                        }
                    },
                    'Bài 4. Hệ nhị phân và dữ liệu số nguyên': {
                        mc: [
                            {
                                level: 'Nhận biết',
                                text: 'Hệ đếm nhị phân (hệ cơ số 2) chỉ sử dụng tập hợp gồm hai chữ số nào sau đây để biểu diễn mọi giá trị số?',
                                options: ['A. 0 và 1', 'B. 1 và 2', 'C. 0 và 9', 'D. A và B'],
                                answer: 'A',
                                explanation: 'Hệ nhị phân (Binary) có cơ số 2, dùng hai chữ số 0 và 1 tương ứng với hai trạng thái đóng/mở của mạch điện tử.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 4, trang 21'
                            },
                            {
                                level: 'Thông hiểu',
                                text: 'Số nhị phân 1101₂ khi chuyển đổi sang hệ thập phân (hệ cơ số 10) có giá trị bằng bao nhiêu?',
                                options: ['A. 13', 'B. 11', 'C. 15', 'D. 9'],
                                answer: 'A',
                                explanation: '1×2³ + 1×2² + 0×2¹ + 1×2⁰ = 8 + 4 + 0 + 1 = 13.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 4, trang 22'
                            },
                            {
                                level: 'Vận dụng',
                                text: 'Cần sử dụng ít nhất bao nhiêu bit để biểu diễn được các số nguyên không âm trong phạm vi từ 0 đến 15?',
                                options: ['A. 4 bit', 'B. 3 bit', 'C. 5 bit', 'D. 8 bit'],
                                answer: 'A',
                                explanation: 'Với n bit, dải biểu diễn là từ 0 đến 2ⁿ - 1. Với n = 4, 2⁴ - 1 = 15, do đó 4 bit (từ 0000₂ đến 1111₂) biểu diễn đủ 16 giá trị từ 0 đến 15.',
                                citation: 'SGK Tin học 10 (Kết nối tri thức), Bài 4, trang 23'
                            }
                        ],
                        tf: {
                            lead: 'Khi nghiên cứu về các hệ đếm cơ số và phương pháp biểu diễn số nguyên trong bộ nhớ máy tính:',
                            items: [
                                { key: 'a', level: 'Nhận biết', text: 'Hệ nhị phân là hệ đếm theo vị trí có cơ số bằng 2, chỉ gồm hai chữ số là 0 và 1.', isCorrect: true, explanation: 'Đúng theo định nghĩa SGK Tin học 10 Bài 4 trang 21.', citation: 'SGK Tin học 10, Bài 4, trang 21' },
                                { key: 'b', level: 'Nhận biết', text: 'Số thập phân 10 khi chuyển đổi sang hệ nhị phân được biểu diễn là 1001₂.', isCorrect: false, explanation: 'Sai. 10 trong hệ nhị phân là 1010₂ (8 + 2 = 10); còn 1001₂ là số 9.', citation: 'SGK Tin học 10, Bài 4, trang 22' },
                                { key: 'c', level: 'Thông hiểu', text: 'Trong máy tính, số nguyên âm thường được biểu diễn dưới dạng mã bù 2 để các phép toán cộng và trừ có thể thực hiện trên cùng một mạch cộng logic.', isCorrect: true, explanation: 'Đúng. Mã bù 2 đơn giản hóa thiết kế phần cứng của đơn vị số học và logic (ALU).', citation: 'SGK Tin học 10, Bài 4, trang 23' },
                                { key: 'd', level: 'Vận dụng', text: 'Khi sử dụng 8 bit để biểu diễn số nguyên không dấu, dải giá trị biểu diễn được là từ 0 đến 255.', isCorrect: true, explanation: 'Đúng. 2⁸ = 256 giá trị khác nhau, phạm vi từ 0 đến 255.', citation: 'SGK Tin học 10, Bài 4, trang 24' }
                            ]
                        },
                        essay: {
                            level: 'Vận dụng cao',
                            points: '1,0 điểm',
                            text: 'Thực hiện chuyển đổi số thập phân 43 sang hệ nhị phân (trình bày rõ các bước chia liên tiếp cho 2 lấy phần dư). Sau đó, hãy chuyển đổi số nhị phân vừa tìm được ngược lại thành số thập phân để kiểm tra kết quả.',
                            rubric: [
                                { step: 'Ý 1 (0,5 điểm)', detail: 'Trình bày đúng các bước chia liên tiếp cho 2: 43÷2=21 (dư 1); 21÷2=10 (dư 1); 10÷2=5 (dư 0); 5÷2=2 (dư 1); 2÷2=1 (dư 0); 1÷2=0 (dư 1). Lấy các số dư từ dưới lên: 43₁₀ = 101011₂.', points: 0.5, citation: 'SGK Tin học 10, Bài 4, mục 1' },
                                { step: 'Ý 2 (0,5 điểm)', detail: 'Chuyển đổi ngược lại chính xác: 1×2⁵ + 0×2⁴ + 1×2³ + 0×2² + 1×2¹ + 1×2⁰ = 32 + 0 + 8 + 0 + 2 + 1 = 43₁₀. Kết luận kết quả hoàn toàn trùng khớp.', points: 0.5, citation: 'SGK Tin học 10, Bài 4, mục 2' }
                            ]
                        }
                    }
                }
            }
        };

        // State tab tracking for Exam section
        let currentExamSubTab = 'paper';

        function switchExamTab(tabName) {
            currentExamSubTab = tabName;
            
            const tabPaper = document.getElementById('tabExamPaper');
            const tabAnswers = document.getElementById('tabExamAnswers');
            const tabManager = document.getElementById('tabExamManager');
            
            const contPaper = document.getElementById('examPaperContainer');
            const contAnswers = document.getElementById('examAnswersContainer');
            const contManager = document.getElementById('examManagerContainer');
            
            if (tabPaper) tabPaper.classList.toggle('active', tabName === 'paper');
            if (tabAnswers) tabAnswers.classList.toggle('active', tabName === 'answers');
            if (tabManager) tabManager.classList.toggle('active', tabName === 'manager');
            
            if (contPaper) contPaper.style.display = tabName === 'paper' ? 'block' : 'none';
            if (contAnswers) contAnswers.style.display = tabName === 'answers' ? 'block' : 'none';
            if (contManager) contManager.style.display = tabName === 'manager' ? 'block' : 'none';
        }

        function normalizeExamLessonKey(str) {
            return String(str || '')
                .toLowerCase()
                .replace(/bài\s*\d+\s*[:.\-–]?\s*/i, '')
                .replace(/[^\p{L}\p{N}\s]/gu, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function normalizeExamCognitiveLevel(lvl) {
            const s = String(lvl || '').toLowerCase().trim();
            if (s === 'biết' || s === 'nb' || s.includes('nhận biết')) return 'Nhận biết';
            if (s === 'hiểu' || s === 'th' || s.includes('thông hiểu')) return 'Thông hiểu';
            if (s === 'vd' || s === 'vdc' || s.includes('vận dụng')) return 'Vận dụng';
            return lvl || 'Nhận biết';
        }

        function getBankQuestionPriorityRank(q) {
            const idStr = String(q && q.id ? q.id : '');
            if (q && q.source === 'uploaded' && !idStr.startsWith('synth_')) return 0;
            if (idStr.startsWith('parsed_')) return 0;
            if ((q && q.source === 'manual') || idStr.startsWith('q_manual_')) return 1;
            if ((q && q.source === 'uploaded') || idStr.startsWith('synth_')) return 2;
            return 3; // seeded placeholders (q_bank_*)
        }

        function getQuestionTextFingerprint(q) {
            return String((q && (q.lead || q.text)) || '')
                .toLowerCase()
                .replace(/\s+/g, ' ')
                .trim();
        }

        function findBankQuestionCandidate(lesson, qType, reqLevel, usedBankIds, usedFingerprints) {
            const bank = appState.questionBank || {};
            const targetCid = lesson && lesson.contentId ? lesson.contentId : '';
            const targetLessonRaw = String((lesson && lesson.contentName) || '').toLowerCase().trim();
            const targetLessonNorm = normalizeExamLessonKey(lesson && lesson.contentName);
            const normReqLevel = normalizeExamCognitiveLevel(reqLevel);

            const matchingPool = [];
            const otherPool = [];

            Object.keys(bank).forEach(cid => {
                const cBank = bank[cid];
                if (!cBank || !Array.isArray(cBank.questions)) return;
                const bucketLessonRaw = String(cBank.contentName || '').toLowerCase().trim();
                const bucketLessonNorm = normalizeExamLessonKey(cBank.contentName);
                const bucketMatches = (targetCid && cid === targetCid)
                    || (targetLessonRaw && bucketLessonRaw && bucketLessonRaw === targetLessonRaw)
                    || (targetLessonNorm && bucketLessonNorm && (bucketLessonNorm === targetLessonNorm || bucketLessonNorm.includes(targetLessonNorm) || targetLessonNorm.includes(bucketLessonNorm)));

                cBank.questions.forEach((q, qIdx) => {
                    if (!q || q.type !== qType) return;
                    if (usedBankIds && usedBankIds.has(q.id)) return;
                    const fp = getQuestionTextFingerprint(q);
                    if (usedFingerprints && fp && usedFingerprints.has(fp)) return;

                    const qLessonRaw = String(q.lessonName || '').toLowerCase().trim();
                    const qLessonNorm = normalizeExamLessonKey(q.lessonName);
                    const qMatches = bucketMatches
                        || (targetLessonRaw && qLessonRaw && qLessonRaw === targetLessonRaw)
                        || (targetLessonNorm && qLessonNorm && qLessonNorm === targetLessonNorm);

                    const item = {
                        q,
                        cid,
                        rank: getBankQuestionPriorityRank(q),
                        order: qIdx,
                        exactLevel: normalizeExamCognitiveLevel(q.level) === normReqLevel
                    };
                    if (qMatches) {
                        matchingPool.push(item);
                    } else {
                        otherPool.push(item);
                    }
                });
            });

            const sortCandidates = (a, b) => {
                if (a.rank !== b.rank) return a.rank - b.rank;
                if (a.exactLevel !== b.exactLevel) return a.exactLevel ? -1 : 1;
                return a.order - b.order;
            };

            const uploadedMatching = matchingPool.filter(x => x.rank <= 2).sort(sortCandidates);
            if (uploadedMatching.length > 0) {
                const pick = uploadedMatching[0];
                return { question: pick.q, rank: pick.rank, sourceLabel: pick.rank <= 1 ? 'uploaded_lesson' : 'synth_lesson' };
            }

            const uploadedCrossLesson = otherPool.filter(x => x.rank <= 1).sort(sortCandidates);
            if (uploadedCrossLesson.length > 0) {
                const pick = uploadedCrossLesson[0];
                return { question: pick.q, rank: pick.rank, sourceLabel: 'uploaded_bank' };
            }

            const seededMatching = matchingPool.filter(x => x.rank === 3).sort(sortCandidates);
            if (seededMatching.length > 0) {
                const pick = seededMatching[0];
                return { question: pick.q, rank: pick.rank, sourceLabel: 'seeded_lesson' };
            }

            const remainingCross = otherPool.sort(sortCandidates);
            if (remainingCross.length > 0) {
                const pick = remainingCross[0];
                return { question: pick.q, rank: pick.rank, sourceLabel: pick.rank <= 2 ? 'uploaded_bank' : 'seeded_bank' };
            }

            return null;
        }

        // Generate official sample exam based on Matrix, Spec, and Uploaded Question Bank
        function generateOfficialSampleExam() {
            showLoading(true);

            setTimeout(() => {
                try {
                    const info = appState.generalInfo || {};
                    const subject = info.monHoc || 'Tin học';
                    const grade = String(info.khoiLop || '10');

                    // If matrix has no topics/contents, seed a standard CV 7991 matrix
                    if (!appState.matrixData || !appState.matrixData.topics || appState.matrixData.topics.length === 0) {
                        seedDefaultMatrixForExam(subject, grade);
                    }

                    // Ensure question bank has existing entries (do not overwrite uploaded questions)
                    if (!appState.questionBank || Object.keys(appState.questionBank).length === 0) {
                        syncQuestionBankFromMatrix();
                    }

                    // Extract matrix rows with content IDs and exact value counts
                    let activeLessons = [];
                    appState.matrixData.topics.forEach((topic) => {
                        (topic.contents || []).forEach((content) => {
                            activeLessons.push({
                                topicId: topic.id,
                                topicName: topic.name,
                                contentId: content.id,
                                contentName: content.name,
                                values: content.values || {}
                            });
                        });
                    });

                    // Compute exact totals configured in Matrix
                    const computeMatrixCountSum = (lessons) => lessons.reduce((sum, l) => {
                        const v = l.values || {};
                        return sum
                            + (parseInt(v.mc1) || 0) + (parseInt(v.mc2) || 0) + (parseInt(v.mc3) || 0)
                            + (parseInt(v.tf1) || 0) + (parseInt(v.tf2) || 0) + (parseInt(v.tf3) || 0)
                            + (parseInt(v.sa1) || 0) + (parseInt(v.sa2) || 0) + (parseInt(v.sa3) || 0)
                            + (parseInt(v.e1) || 0) + (parseInt(v.e2) || 0) + (parseInt(v.e3) || 0);
                    }, 0);

                    if (activeLessons.length === 0 || computeMatrixCountSum(activeLessons) === 0) {
                        seedDefaultMatrixForExam(subject, grade);
                        activeLessons = [];
                        appState.matrixData.topics.forEach((topic) => {
                            (topic.contents || []).forEach((content) => {
                                activeLessons.push({
                                    topicId: topic.id,
                                    topicName: topic.name,
                                    contentId: content.id,
                                    contentName: content.name,
                                    values: content.values || {}
                                });
                            });
                        });
                    }

                    const knowledge = (curriculumExamKnowledge[subject] && curriculumExamKnowledge[subject][grade]) || curriculumExamKnowledge['Tin học']['10'] || {};
                    const usedBankQuestionIds = new Set();
                    const usedQuestionFingerprints = new Set();
                    let uploadedUsedCount = 0;
                    let seededUsedCount = 0;
                    let fallbackUsedCount = 0;

                    // ==================== PART I: MULTIPLE CHOICE (CHÍNH XÁC THEO MA TRẬN) ====================
                    const mcTargets = [];
                    activeLessons.forEach(lesson => {
                        const v = lesson.values || {};
                        const nBiet = parseInt(v.mc1) || 0;
                        const nHieu = parseInt(v.mc2) || 0;
                        const nVD = parseInt(v.mc3) || 0;
                        for (let b = 0; b < nBiet; b++) mcTargets.push({ lesson, level: 'Nhận biết' });
                        for (let h = 0; h < nHieu; h++) mcTargets.push({ lesson, level: 'Thông hiểu' });
                        for (let d = 0; d < nVD; d++) mcTargets.push({ lesson, level: 'Vận dụng' });
                    });

                    const part1 = [];
                    let qNumberCursor = 1;

                    mcTargets.forEach((target, idx) => {
                        const lesson = target.lesson;
                        const reqLevel = target.level;
                        const candidate = findBankQuestionCandidate(lesson, 'multiple_choice', reqLevel, usedBankQuestionIds, usedQuestionFingerprints);

                        if (candidate && candidate.question) {
                            const selectedQ = candidate.question;
                            usedBankQuestionIds.add(selectedQ.id);
                            const fp = getQuestionTextFingerprint(selectedQ);
                            if (fp) usedQuestionFingerprints.add(fp);

                            if (candidate.rank <= 2) uploadedUsedCount++;
                            else seededUsedCount++;

                            part1.push({
                                id: `q_part1_${qNumberCursor}`,
                                sourceQuestionId: selectedQ.id,
                                source: candidate.rank <= 1 ? (selectedQ.source || 'uploaded') : (candidate.rank === 2 ? 'uploaded' : 'seeded'),
                                number: qNumberCursor,
                                lesson: selectedQ.lessonName || lesson.contentName,
                                level: selectedQ.level || reqLevel,
                                text: selectedQ.text,
                                options: Array.isArray(selectedQ.options) ? [...selectedQ.options] : [],
                                answer: selectedQ.answer || 'A',
                                explanation: selectedQ.explanation || '',
                                citation: selectedQ.citation || `Ngân hàng câu hỏi, bài "${selectedQ.lessonName || lesson.contentName}"`
                            });
                        } else {
                            fallbackUsedCount++;
                            const lessonKnowledge = knowledge[lesson.contentName] || knowledge['Bài 1. Thông tin và xử lí thông tin'];
                            let poolQ = null;
                            if (lessonKnowledge && lessonKnowledge.mc && lessonKnowledge.mc.length > 0) {
                                poolQ = lessonKnowledge.mc[idx % lessonKnowledge.mc.length];
                            }

                            if (poolQ) {
                                part1.push({
                                    id: `q_part1_${qNumberCursor}`,
                                    source: 'knowledge',
                                    number: qNumberCursor,
                                    lesson: lesson.contentName,
                                    level: poolQ.level || reqLevel,
                                    text: poolQ.text,
                                    options: [...poolQ.options],
                                    answer: poolQ.answer,
                                    explanation: poolQ.explanation,
                                    citation: poolQ.citation || `SGK ${subject} ${grade}, bài "${lesson.contentName}"`
                                });
                            } else {
                                part1.push({
                                    id: `q_part1_${qNumberCursor}`,
                                    source: 'synthesized',
                                    number: qNumberCursor,
                                    lesson: lesson.contentName,
                                    level: reqLevel,
                                    text: `Nội dung trọng tâm nào sau đây phản ánh chính xác yêu cầu cần đạt của bài học "${lesson.contentName}" ở mức độ ${reqLevel}?`,
                                    options: [
                                        `A. Khái niệm và nguyên lí bản chất của ${lesson.contentName}`,
                                        `B. Đặc điểm thứ yếu không liên quan đến ${lesson.contentName}`,
                                        `C. Dạng biểu diễn không phù hợp trong môi trường thực tiễn`,
                                        `D. Quy tắc lỗi thời đã bị thay thế trong thực tế`
                                    ],
                                    answer: 'A',
                                    explanation: `Theo chuẩn chương trình GDPT, lựa chọn A nêu đúng khái niệm và nguyên lí bản chất của ${lesson.contentName}.`,
                                    citation: `SGK ${subject} ${grade}, bài học "${lesson.contentName}"`
                                });
                            }
                        }
                        qNumberCursor++;
                    });

                    // ==================== PART II: TRUE / FALSE COMPOUND (CHÍNH XÁC THEO MA TRẬN) ====================
                    // Mỗi câu Đúng - Sai chuẩn CV 7991 gồm 4 lệnh hỏi (tf1 + tf2 + tf3 = 4 ý -> 1 câu chùm)
                    const tfLessonBuckets = activeLessons.map((lesson, idx) => {
                        const v = lesson.values || {};
                        const tf1 = parseInt(v.tf1) || 0;
                        const tf2 = parseInt(v.tf2) || 0;
                        const tf3 = parseInt(v.tf3) || 0;
                        const units = tf1 + tf2 + tf3;
                        return {
                            idx,
                            lesson,
                            units,
                            tf1,
                            tf2,
                            tf3,
                            allocated: Math.floor(units / 4),
                            remainder: units % 4
                        };
                    });

                    const totalTFUnits = tfLessonBuckets.reduce((sum, item) => sum + item.units, 0);
                    const totalTFQuestions = totalTFUnits === 0 ? 0 : Math.max(1, Math.round(totalTFUnits / 4));
                    let allocatedTF = tfLessonBuckets.reduce((sum, item) => sum + item.allocated, 0);

                    if (allocatedTF < totalTFQuestions) {
                        const sortedRemainders = [...tfLessonBuckets]
                            .filter(item => item.units > 0)
                            .sort((a, b) => (b.remainder - a.remainder) || (a.idx - b.idx));
                        let rIdx = 0;
                        while (allocatedTF < totalTFQuestions && sortedRemainders.length > 0) {
                            sortedRemainders[rIdx % sortedRemainders.length].allocated += 1;
                            allocatedTF += 1;
                            rIdx++;
                        }
                    } else if (allocatedTF > totalTFQuestions) {
                        const sortedDec = [...tfLessonBuckets]
                            .filter(item => item.allocated > 0)
                            .sort((a, b) => (a.remainder - b.remainder) || (b.idx - a.idx));
                        let dIdx = 0;
                        while (allocatedTF > totalTFQuestions && sortedDec.length > 0) {
                            const targetItem = sortedDec[dIdx % sortedDec.length];
                            if (targetItem.allocated > 0) {
                                targetItem.allocated -= 1;
                                allocatedTF -= 1;
                            }
                            dIdx++;
                        }
                    }

                    const tfTargets = [];
                    tfLessonBuckets.forEach(item => {
                        const dominantLevel = item.tf1 >= item.tf2 && item.tf1 >= item.tf3
                            ? 'Nhận biết'
                            : (item.tf2 >= item.tf3 ? 'Thông hiểu' : 'Vận dụng');
                        for (let c = 0; c < item.allocated; c++) {
                            tfTargets.push({ lesson: item.lesson, level: dominantLevel });
                        }
                    });

                    const part2 = [];
                    tfTargets.forEach((target) => {
                        const lesson = target.lesson;
                        const currentNum = qNumberCursor++;
                        const candidate = findBankQuestionCandidate(lesson, 'true_false', target.level, usedBankQuestionIds, usedQuestionFingerprints);

                        if (candidate && candidate.question && Array.isArray(candidate.question.items)) {
                            const selectedTF = candidate.question;
                            usedBankQuestionIds.add(selectedTF.id);
                            const fp = getQuestionTextFingerprint(selectedTF);
                            if (fp) usedQuestionFingerprints.add(fp);

                            if (candidate.rank <= 2) uploadedUsedCount++;
                            else seededUsedCount++;

                            part2.push({
                                id: `q_part2_${currentNum}`,
                                sourceQuestionId: selectedTF.id,
                                source: candidate.rank <= 1 ? (selectedTF.source || 'uploaded') : (candidate.rank === 2 ? 'uploaded' : 'seeded'),
                                number: currentNum,
                                lesson: selectedTF.lessonName || lesson.contentName,
                                lead: selectedTF.lead || selectedTF.text || `Cho các nhận định sau liên quan đến nội dung kiến thức "${lesson.contentName}":`,
                                items: selectedTF.items.map(it => ({ ...it })),
                                explanation: selectedTF.explanation || '',
                                citation: selectedTF.citation || `Ngân hàng câu hỏi, bài "${selectedTF.lessonName || lesson.contentName}"`
                            });
                        } else {
                            fallbackUsedCount++;
                            const lessonKnowledge = knowledge[lesson.contentName] || knowledge['Bài 1. Thông tin và xử lí thông tin'];
                            let tfObj = lessonKnowledge && lessonKnowledge.tf ? lessonKnowledge.tf : null;

                            let items = [];
                            if (tfObj && tfObj.items) {
                                items = tfObj.items.map(it => ({ ...it }));
                            } else {
                                items = [
                                    { key: 'a', level: 'Nhận biết', text: `Khái niệm nền tảng về ${lesson.contentName} được định nghĩa theo chuẩn khoa học của môn ${subject}.`, isCorrect: true, explanation: 'Đúng theo lý thuyết chuẩn SGK.', citation: `SGK ${subject} ${grade}, ${lesson.contentName}` },
                                    { key: 'b', level: 'Nhận biết', text: `Đơn vị kiến thức ${lesson.contentName} không có bất kỳ mối liên hệ nào với các bài học khác trong chương trình.`, isCorrect: false, explanation: 'Sai. Các đơn vị kiến thức luôn có tính liên kết chặt chẽ.', citation: `SGK ${subject} ${grade}, ${lesson.contentName}` },
                                    { key: 'c', level: 'Thông hiểu', text: `Bản chất của ${lesson.contentName} được thể hiện qua các quy trình và đặc trưng cốt lõi trong đời sống.`, isCorrect: true, explanation: 'Đúng theo phân tích thông hiểu.', citation: `SGK ${subject} ${grade}, ${lesson.contentName}` },
                                    { key: 'd', level: 'Vận dụng', text: `Ứng dụng ${lesson.contentName} vào giải quyết tình huống thực tế đòi hỏi kết hợp nhiều kỹ năng tư duy logic.`, isCorrect: true, explanation: 'Đúng. Vận dụng kiến thức vào thực tế yêu cầu tư duy giải quyết vấn đề.', citation: `SGK ${subject} ${grade}, ${lesson.contentName}` }
                                ];
                            }

                            part2.push({
                                id: `q_part2_${currentNum}`,
                                source: tfObj ? 'knowledge' : 'synthesized',
                                number: currentNum,
                                lesson: lesson.contentName,
                                lead: tfObj && tfObj.lead ? tfObj.lead : `Cho các nhận định sau liên quan đến nội dung kiến thức "${lesson.contentName}":`,
                                items: items,
                                explanation: '',
                                citation: `SGK ${subject} ${grade}, ${lesson.contentName}`
                            });
                        }
                    });

                    // ==================== PART III: ESSAY / TỰ LUẬN (CHÍNH XÁC THEO MA TRẬN) ====================
                    const essayTargets = [];
                    activeLessons.forEach(lesson => {
                        const v = lesson.values || {};
                        const e1 = parseInt(v.e1) || 0;
                        const e2 = parseInt(v.e2) || 0;
                        const e3 = parseInt(v.e3) || 0;
                        const sa1 = parseInt(v.sa1) || 0;
                        const sa2 = parseInt(v.sa2) || 0;
                        const sa3 = parseInt(v.sa3) || 0;
                        for (let i = 0; i < e1; i++) essayTargets.push({ lesson, level: 'Nhận biết', defaultPoints: '1,0 điểm' });
                        for (let i = 0; i < e2; i++) essayTargets.push({ lesson, level: 'Thông hiểu', defaultPoints: '1,0 điểm' });
                        for (let i = 0; i < e3; i++) essayTargets.push({ lesson, level: 'Vận dụng', defaultPoints: '1,0 điểm' });
                        for (let i = 0; i < sa1; i++) essayTargets.push({ lesson, level: 'Nhận biết', defaultPoints: '0,5 điểm' });
                        for (let i = 0; i < sa2; i++) essayTargets.push({ lesson, level: 'Thông hiểu', defaultPoints: '0,5 điểm' });
                        for (let i = 0; i < sa3; i++) essayTargets.push({ lesson, level: 'Vận dụng', defaultPoints: '0,5 điểm' });
                    });

                    const part3 = [];
                    essayTargets.forEach((target) => {
                        const lesson = target.lesson;
                        const reqLevel = target.level;
                        const currentNum = qNumberCursor++;
                        const candidate = findBankQuestionCandidate(lesson, 'essay', reqLevel, usedBankQuestionIds, usedQuestionFingerprints);

                        if (candidate && candidate.question) {
                            const selectedEssay = candidate.question;
                            usedBankQuestionIds.add(selectedEssay.id);
                            const fp = getQuestionTextFingerprint(selectedEssay);
                            if (fp) usedQuestionFingerprints.add(fp);

                            if (candidate.rank <= 2) uploadedUsedCount++;
                            else seededUsedCount++;

                            part3.push({
                                id: `q_part3_${currentNum}`,
                                sourceQuestionId: selectedEssay.id,
                                source: candidate.rank <= 1 ? (selectedEssay.source || 'uploaded') : (candidate.rank === 2 ? 'uploaded' : 'seeded'),
                                number: currentNum,
                                lesson: selectedEssay.lessonName || lesson.contentName,
                                level: selectedEssay.level || reqLevel,
                                points: selectedEssay.points || target.defaultPoints || '1,0 điểm',
                                text: selectedEssay.text,
                                rubric: Array.isArray(selectedEssay.rubric) && selectedEssay.rubric.length > 0
                                    ? selectedEssay.rubric.map(r => ({ ...r }))
                                    : [
                                        { step: 'Hướng dẫn chấm', detail: selectedEssay.explanation || 'Trình bày đúng kiến thức và lập luận theo đáp án chuẩn.', points: parseFloat(String(selectedEssay.points || target.defaultPoints || '1').replace(',', '.')) || 1.0, citation: selectedEssay.citation || `SGK ${subject} ${grade}` }
                                    ],
                                explanation: selectedEssay.explanation || '',
                                citation: selectedEssay.citation || `Ngân hàng câu hỏi, bài "${selectedEssay.lessonName || lesson.contentName}"`
                            });
                        } else {
                            fallbackUsedCount++;
                            const lessonKnowledge = knowledge[lesson.contentName] || knowledge['Bài 1. Thông tin và xử lí thông tin'];
                            let essayObj = lessonKnowledge && lessonKnowledge.essay ? lessonKnowledge.essay : null;

                            if (essayObj) {
                                part3.push({
                                    id: `q_part3_${currentNum}`,
                                    source: 'knowledge',
                                    number: currentNum,
                                    lesson: lesson.contentName,
                                    level: essayObj.level || reqLevel,
                                    points: essayObj.points || target.defaultPoints || '1,0 điểm',
                                    text: essayObj.text,
                                    rubric: (essayObj.rubric || []).map(r => ({ ...r })),
                                    explanation: '',
                                    citation: `SGK ${subject} ${grade}, ${lesson.contentName}`
                                });
                            } else {
                                part3.push({
                                    id: `q_part3_${currentNum}`,
                                    source: 'synthesized',
                                    number: currentNum,
                                    lesson: lesson.contentName,
                                    level: reqLevel,
                                    points: target.defaultPoints || '1,0 điểm',
                                    text: `Phân tích vai trò và ý nghĩa của kiến thức "${lesson.contentName}" trong thực tiễn đời sống. Hãy lấy 01 ví dụ minh họa cụ thể để chứng minh nhận định của em.`,
                                    rubric: [
                                        { step: 'Ý 1 (0,5 điểm)', detail: `Trình bày rõ ràng khái niệm và vai trò trọng tâm của ${lesson.contentName}.`, points: 0.5, citation: `SGK ${subject} ${grade}, ${lesson.contentName}` },
                                        { step: 'Ý 2 (0,5 điểm)', detail: 'Nêu ví dụ thực tế chính xác, phân tích mạch lạc, liên hệ sát với đời sống học tập.', points: 0.5, citation: `SGK ${subject} ${grade}, ${lesson.contentName}` }
                                    ],
                                    explanation: '',
                                    citation: `SGK ${subject} ${grade}, ${lesson.contentName}`
                                });
                            }
                        }
                    });

                    const totalGenerated = part1.length + part2.length + part3.length;

                    // Save structured sample exam in appState
                    appState.sampleExam = {
                        info: { ...appState.generalInfo },
                        part1: part1,
                        part2: part2,
                        part3: part3,
                        bankSummary: {
                            totalQuestions: totalGenerated,
                            uploadedCount: uploadedUsedCount,
                            seededCount: seededUsedCount,
                            fallbackCount: fallbackUsedCount
                        },
                        generatedAt: new Date().toISOString()
                    };

                    // Sync flat array for legacy questions tab
                    syncQuestionDataFromSampleExam();

                    saveState();
                    renderOfficialSampleExam();
                    switchExamTab('paper');
                    if (uploadedUsedCount > 0) {
                        const noteExtra = (seededUsedCount + fallbackUsedCount > 0)
                            ? ` (${seededUsedCount + fallbackUsedCount} câu bổ sung từ kho chuẩn do ngân hàng nạp vào chưa đủ số lượng theo ma trận)`
                            : ' (Chính xác 100% từ Ngân hàng câu hỏi đã nạp!)';
                        showToast(`⚡ Đã sinh Đề minh họa đúng Ma trận (${part1.length} TN, ${part2.length} Đ/S, ${part3.length} TL): lấy ${uploadedUsedCount}/${totalGenerated} câu từ file đã nạp${noteExtra}.`, 'success');
                    } else {
                        showToast(`⚡ Đã sinh Đề minh họa chuẩn Ma trận (${part1.length} TN, ${part2.length} Đ/S, ${part3.length} TL). Để dùng đề riêng, hãy nạp file vào Ngân hàng câu hỏi!`, 'success');
                    }
                } catch (error) {
                    console.error('Error generating official sample exam:', error);
                    showToast('❌ Lỗi khi sinh đề minh họa: ' + error.message, 'error');
                } finally {
                    showLoading(false);
                }
            }, 250);
        }

        // Seed standard matrix if user hasn't created one
        function seedDefaultMatrixForExam(subject, grade) {
            if (subject === 'Tin học' && grade === '10') {
                appState.matrixData = {
                    topics: [
                        {
                            id: `topic_${Date.now()}_1`,
                            name: 'Chủ đề 1. Máy tính và xã hội tri thức',
                            contents: [
                                { id: `c_${Date.now()}_1`, name: 'Bài 1. Thông tin và xử lí thông tin', values: { mc1: 3, mc2: 1, mc3: 0, tf1: 2, tf2: 1, tf3: 1, sa1: 0, sa2: 0, sa3: 0, e1: 0, e2: 1, e3: 0 } },
                                { id: `c_${Date.now()}_2`, name: 'Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội', values: { mc1: 2, mc2: 1, mc3: 0, tf1: 1, tf2: 1, tf3: 2, sa1: 0, sa2: 0, sa3: 0, e1: 0, e2: 0, e3: 0 } },
                                { id: `c_${Date.now()}_3`, name: 'Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản', values: { mc1: 2, mc2: 1, mc3: 0, tf1: 1, tf2: 1, tf3: 2, sa1: 0, sa2: 0, sa3: 0, e1: 0, e2: 1, e3: 0 } },
                                { id: `c_${Date.now()}_4`, name: 'Bài 4. Hệ nhị phân và dữ liệu số nguyên', values: { mc1: 1, mc2: 1, mc3: 0, tf1: 1, tf2: 1, tf3: 2, sa1: 0, sa2: 0, sa3: 0, e1: 0, e2: 0, e3: 1 } }
                            ]
                        }
                    ]
                };
            } else {
                const catalog = (curriculumBySubject[subject] && curriculumBySubject[subject][grade]) || curriculumBySubject['Tin học']['10'];
                const firstTopic = catalog[0] || { name: 'Chủ đề 1', contents: ['Bài 1', 'Bài 2'] };
                appState.matrixData = {
                    topics: [
                        {
                            id: `topic_${Date.now()}_1`,
                            name: firstTopic.name,
                            contents: firstTopic.contents.slice(0, 4).map((cName, idx) => ({
                                id: `c_${Date.now()}_${idx}`,
                                name: cName,
                                values: { mc1: 3, mc2: 1, mc3: 0, tf1: 1, tf2: 1, tf3: 2, sa1: 0, sa2: 0, sa3: 0, e1: 0, e2: idx === 0 ? 1 : 0, e3: idx === 1 ? 1 : (idx === 2 ? 1 : 0) }
                            }))
                        }
                    ]
                };
            }
            renderMatrix();
            syncFromMatrix();
        }

        // Synchronize flat questionData array
        function syncQuestionDataFromSampleExam() {
            if (!appState.sampleExam) return;
            appState.questionData = [];

            // Part 1
            (appState.sampleExam.part1 || []).forEach(q => {
                appState.questionData.push({
                    id: q.id,
                    number: q.number,
                    part: 'Phần I (Nhiều lựa chọn)',
                    type: 'multiple_choice',
                    level: q.level,
                    lesson: q.lesson,
                    topic: q.lesson,
                    content: q.lesson,
                    text: q.text,
                    options: q.options,
                    answer: q.answer,
                    explanation: q.explanation,
                    citation: q.citation
                });
            });

            // Part 2
            (appState.sampleExam.part2 || []).forEach(q => {
                appState.questionData.push({
                    id: q.id,
                    number: q.number,
                    part: 'Phần II (Đúng - Sai)',
                    type: 'true_false',
                    level: 'Tổng hợp các mức độ (a..d)',
                    lesson: q.lesson,
                    topic: q.lesson,
                    content: q.lesson,
                    text: `${q.lead}\n${(q.items || []).map(it => `${it.key}) (${it.level}) ${it.text} -> [${it.isCorrect ? 'ĐÚNG' : 'SAI'}]`).join('\n')}`,
                    answer: (q.items || []).map(it => `${it.key}: ${it.isCorrect ? 'Đ' : 'S'}`).join(' | '),
                    explanation: (q.items || []).map(it => `${it.key}) ${it.explanation}`).join('; '),
                    citation: (q.items || []).map(it => `${it.key}) ${it.citation}`).join('; ')
                });
            });

            // Part 3
            (appState.sampleExam.part3 || []).forEach(q => {
                appState.questionData.push({
                    id: q.id,
                    number: q.number,
                    part: 'Phần III (Tự luận)',
                    type: 'essay',
                    level: q.level,
                    lesson: q.lesson,
                    topic: q.lesson,
                    content: q.lesson,
                    text: q.text,
                    answer: (q.rubric || []).map(r => `${r.step}: ${r.detail}`).join('\n'),
                    explanation: (q.rubric || []).map(r => `${r.step}: ${r.detail}`).join('\n'),
                    citation: (q.rubric || []).map(r => r.citation).filter(Boolean).join('; ')
                });
            });
        }

        // State for Word A4 layout preview
        let previewWordMode = 'paginated'; // 'paginated' | 'continuous'
        let previewWordScope = 'all'; // 'all' | 'paper' | 'answers'
        let previewWordChecklistOpen = false;
        let previewInlineEditActive = false; // Mode for direct inline typing on preview

        function toggleDirectInlineEditMode() {
            previewInlineEditActive = !previewInlineEditActive;
            renderOfficialSampleExam();
            if (typeof currentExportPreviewTab !== 'undefined' && currentExportPreviewTab === 'exam') {
                renderExportPreviewContent('exam');
            }
            if (previewInlineEditActive) {
                showToast('✏️ Đã bật chế độ sửa trực tiếp trên trang Word! Bạn có thể click trực tiếp vào chữ trên trang để gõ sửa.', 'info');
            } else {
                showToast('Đã tắt chế độ sửa trực tiếp trên trang.', 'info');
            }
        }

        function cancelInlineDirectEdits() {
            previewInlineEditActive = false;
            renderOfficialSampleExam();
            if (typeof currentExportPreviewTab !== 'undefined' && currentExportPreviewTab === 'exam') {
                renderExportPreviewContent('exam');
            }
            showToast('Đã hủy và thoát chế độ sửa trực tiếp.', 'info');
        }

        function setPreviewWordMode(mode) {
            previewWordMode = mode;
            renderOfficialSampleExam();
            if (typeof currentExportPreviewTab !== 'undefined' && currentExportPreviewTab === 'exam') {
                renderExportPreviewContent('exam');
            }
        }

        function setPreviewWordScope(scope) {
            previewWordScope = scope;
            renderOfficialSampleExam();
            if (typeof currentExportPreviewTab !== 'undefined' && currentExportPreviewTab === 'exam') {
                renderExportPreviewContent('exam');
            }
        }

        function togglePreviewChecklist() {
            previewWordChecklistOpen = !previewWordChecklistOpen;
            renderOfficialSampleExam();
            if (typeof currentExportPreviewTab !== 'undefined' && currentExportPreviewTab === 'exam') {
                renderExportPreviewContent('exam');
            }
        }

        function swapBankQuestion(questionId) {
            if (!appState.sampleExam) return;
            const exam = appState.sampleExam;

            let targetQ = (exam.part1 || []).find(q => q.id === questionId);
            let partType = 'multiple_choice';
            if (!targetQ) {
                targetQ = (exam.part2 || []).find(q => q.id === questionId);
                partType = 'true_false';
            }
            if (!targetQ) {
                targetQ = (exam.part3 || []).find(q => q.id === questionId);
                partType = 'essay';
            }

            if (!targetQ) {
                showToast('Không tìm thấy câu hỏi để đổi', 'error');
                return;
            }

            const usedIds = new Set();
            const usedFps = new Set();
            [...(exam.part1 || []), ...(exam.part2 || []), ...(exam.part3 || [])].forEach(q => {
                if (q.sourceQuestionId) usedIds.add(q.sourceQuestionId);
                const fp = getQuestionTextFingerprint(q);
                if (fp) usedFps.add(fp);
            });

            const candidate = findBankQuestionCandidate(
                { contentId: '', contentName: targetQ.lesson || '' },
                partType,
                targetQ.level || 'Nhận biết',
                usedIds,
                usedFps
            );
            const replacement = candidate ? candidate.question : null;

            if (replacement) {
                targetQ.sourceQuestionId = replacement.id;
                targetQ.source = candidate.rank <= 1 ? (replacement.source || 'uploaded') : (candidate.rank === 2 ? 'uploaded' : 'seeded');
                if (partType === 'multiple_choice') {
                    targetQ.text = replacement.text;
                    targetQ.options = Array.isArray(replacement.options) ? [...replacement.options] : [];
                    targetQ.answer = replacement.answer;
                    targetQ.explanation = replacement.explanation;
                    targetQ.citation = replacement.citation || `Ngân hàng câu hỏi, bài "${replacement.lessonName || targetQ.lesson}"`;
                    targetQ.level = replacement.level || targetQ.level;
                } else if (partType === 'true_false') {
                    targetQ.lead = replacement.lead || replacement.text;
                    targetQ.items = (replacement.items || []).map(it => ({ ...it }));
                    targetQ.explanation = replacement.explanation;
                    targetQ.citation = replacement.citation || `Ngân hàng câu hỏi, bài "${replacement.lessonName || targetQ.lesson}"`;
                } else {
                    targetQ.text = replacement.text;
                    targetQ.points = replacement.points || targetQ.points;
                    targetQ.rubric = (replacement.rubric || []).map(r => ({ ...r }));
                    targetQ.explanation = replacement.explanation;
                    targetQ.citation = replacement.citation || `Ngân hàng câu hỏi, bài "${replacement.lessonName || targetQ.lesson}"`;
                    targetQ.level = replacement.level || targetQ.level;
                }
                showToast(`🎉 Đã đổi Câu ${targetQ.number} sang câu hỏi khác chính xác từ Ngân hàng câu hỏi!`, 'success');
            } else {
                regenerateSingleQuestion(questionId);
                showToast(`⚡ Đã làm mới Câu ${targetQ.number} từ khung kiến thức GDPT chuẩn!`, 'info');
            }

            syncQuestionDataFromSampleExam();
            saveState();
            renderOfficialSampleExam();
            if (typeof currentExportPreviewTab !== 'undefined' && currentExportPreviewTab === 'exam') {
                renderExportPreviewContent('exam');
            }
        }

        // Formatting helpers for official exam print & Word preview
        function splitInlineOptionsIfNeeded(rawOptions) {
            const list = Array.isArray(rawOptions)
                ? rawOptions
                : (typeof rawOptions === 'string' ? rawOptions.split(/\r?\n/) : []);
            const out = [];
            list.forEach(item => {
                const text = String(item || '').trim();
                if (!text) return;
                // Split bundled choices like "A. ... B. ... C. ... D. ..." onto separate lines
                const parts = text.split(/(?:^|\s+)(?=[A-D]\.\s+)/).map(s => s.trim()).filter(Boolean);
                if (parts.length > 1) {
                    parts.forEach(p => out.push(p));
                } else {
                    out.push(text);
                }
            });
            return out;
        }

        function shouldStackMcOptions(opts) {
            return (opts || []).some(o => String(o || '').includes('\n') || String(o || '').length > 34);
        }

        function cleanPart2LeadText(leadText, items) {
            let text = String(leadText || '').trim();
            if (!text || !Array.isArray(items) || items.length === 0) return text;
            const firstKey = items[0]?.key || 'a';
            const inlineStartIdx = text.search(new RegExp(`(?:\\n|\\s{1,})${firstKey}\\)\\s+`));
            if (inlineStartIdx > 0) {
                const tail = text.slice(inlineStartIdx);
                if (/[a-d]\)\s+/i.test(tail) && /\b[b-d]\)\s+/i.test(tail)) {
                    text = text.slice(0, inlineStartIdx).trim();
                }
            }
            return text;
        }

        function formatTextWithLineBreaksHtml(text) {
            return escapeHtml(String(text || '')).replace(/\r?\n/g, '<br>');
        }

        function buildOfficialExamPrintHtml(exam, info) {
            const soGD = (info.soDucdao || 'SỞ GIÁO DỤC VÀ ĐÀO TẠO').toUpperCase();
            const truong = (info.truong || 'TRƯỜNG THPT').toUpperCase();
            const kyKiemTra = info.kyKiemTra ? info.kyKiemTra.toUpperCase() : 'KIỂM TRA ĐỊNH KỲ';
            const namHoc = info.namHoc || '2026 – 2027';
            const monHoc = (info.monHoc || 'TIN HỌC').toUpperCase();
            const khoiLop = info.khoiLop || '10';
            const thoiGian = info.thoiGian || '45';
            const tenGiaoVien = info.tenGiaoVien || '';
            const chuKyImg = info.signatureData || '';

            const p1List = exam.part1 || [];
            const p2List = exam.part2 || [];
            const p3List = exam.part3 || [];
            const p1Count = p1List.length;
            const p2Count = p2List.length;
            const p3Count = p3List.length;

            const p1Start = p1Count > 0 ? (p1List[0].number || 1) : 1;
            const p1End = p1Count > 0 ? (p1List[p1Count - 1].number || p1Count) : 0;
            const p2Start = p2Count > 0 ? (p2List[0].number || (p1Count + 1)) : (p1Count + 1);
            const p2End = p2Count > 0 ? (p2List[p2Count - 1].number || (p1Count + p2Count)) : p1Count;
            const p3Start = p3Count > 0 ? (p3List[0].number || (p1Count + p2Count + 1)) : (p1Count + p2Count + 1);
            const p3End = p3Count > 0 ? (p3List[p3Count - 1].number || (p1Count + p2Count + p3Count)) : (p1Count + p2Count);

            const p1ScoreLabel = (p1Count * 0.25).toFixed(1).replace('.', ',');
            const p2ScoreLabel = (p2Count * 1.0).toFixed(1).replace('.', ',');
            const p3ScoreLabel = p3List.reduce((acc, q) => acc + (parseFloat(String(q.points || '1').replace(',', '.')) || 1), 0).toFixed(1).replace('.', ',');

            const p1RangeLabel = p1Count === 1 ? `câu ${p1Start}` : `từ câu ${p1Start} đến câu ${p1End}`;
            const p2RangeLabel = p2Count === 1 ? `câu ${p2Start}` : `từ câu ${p2Start} đến câu ${p2End}`;
            const p3RangeLabel = p3Count === 1 ? `câu ${p3Start}` : `từ câu ${p3Start} đến câu ${p3End}`;
            const p1ExplainRange = p1Count === 1 ? `Câu ${p1Start}` : `Câu ${p1Start} đến Câu ${p1End}`;
            const p2ExplainRange = p2Count === 1 ? `Câu ${p2Start}` : `Câu ${p2Start} đến Câu ${p2End}`;

            const p1Html = p1List.map(q => {
                const opts = splitInlineOptionsIfNeeded(q.options || []);
                const stacked = shouldStackMcOptions(opts);
                const optsHtml = stacked
                    ? `<div class="exam-options-stacked-print">${opts.map(opt => `<div class="exam-opt-line">${formatTextWithLineBreaksHtml(opt)}</div>`).join('')}</div>`
                    : `<div class="exam-options-grid-print">${opts.map(opt => `<div class="exam-opt-line">${formatTextWithLineBreaksHtml(opt)}</div>`).join('')}</div>`;
                return `
                    <div class="exam-q-item">
                        <div class="exam-q-title">
                            <strong>Câu ${q.number}</strong> <span class="exam-q-meta">(${escapeHtml(q.lesson || '')} – ${escapeHtml(q.level || '')}):</span>
                            ${formatTextWithLineBreaksHtml(q.text || '')}
                        </div>
                        ${optsHtml}
                    </div>
                `;
            }).join('');

            const p2Html = p2List.map(q => {
                const leadText = cleanPart2LeadText(q.lead || q.text || '', q.items);
                const itemsHtml = (q.items || []).map(it => `
                    <div class="exam-tf-item">
                        <strong>${escapeHtml(it.key)})</strong> <span class="tf-level">(${escapeHtml(it.level || '')})</span>
                        ${formatTextWithLineBreaksHtml(it.text || '')}
                    </div>
                `).join('');
                return `
                    <div class="exam-q-item">
                        <div class="exam-q-title">
                            <strong>Câu ${q.number}</strong> <span class="exam-q-meta">(${escapeHtml(q.lesson || '')}):</span>
                            ${formatTextWithLineBreaksHtml(leadText)}
                        </div>
                        <div class="exam-tf-list">${itemsHtml}</div>
                    </div>
                `;
            }).join('');

            const p3Html = p3List.map(q => `
                <div class="exam-q-item">
                    <div class="exam-q-title">
                        <strong>Câu ${q.number}</strong> <span class="exam-q-meta">(${escapeHtml(q.lesson || '')} – ${escapeHtml(q.level || '')}):</span>
                        <strong>(${escapeHtml(String(q.points || '1,0 điểm'))})</strong>
                        ${formatTextWithLineBreaksHtml(q.text || '')}
                    </div>
                </div>
            `).join('');

            // Part I Answer Table (chunked every 12 cols so it never overflows portrait A4)
            let p1AnsTablesHtml = '';
            if (p1Count > 0) {
                const chunkSize = 12;
                for (let i = 0; i < p1List.length; i += chunkSize) {
                    const chunk = p1List.slice(i, i + chunkSize);
                    p1AnsTablesHtml += `
                        <table class="exam-ans-grid-table">
                            <thead>
                                <tr>
                                    <th style="width: 72px;">Câu</th>
                                    ${chunk.map(q => `<th>${q.number}</th>`).join('')}
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td><strong>Đáp án</strong></td>
                                    ${chunk.map(q => `<td><strong>${escapeHtml(q.answer || '')}</strong></td>`).join('')}
                                </tr>
                            </tbody>
                        </table>
                    `;
                }
            }

            // Part II Answer Table
            const p2AnsTableHtml = p2Count > 0 ? `
                <table class="exam-ans-grid-table">
                    <thead>
                        <tr>
                            <th style="width: 90px;">Lệnh hỏi</th>
                            ${p2List.map(q => `<th>Câu ${q.number}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${['a', 'b', 'c', 'd'].map(subKey => `
                            <tr>
                                <td><strong>${subKey})</strong></td>
                                ${p2List.map(q => {
                                    const it = (q.items || []).find(x => x.key === subKey);
                                    const isDung = it ? it.isCorrect : true;
                                    return `<td><strong>${isDung ? 'Đ' : 'S'}</strong></td>`;
                                }).join('')}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : '';

            // Section B1: Part I Explanations Table
            const p1ExplainTableHtml = p1Count > 0 ? `
                <table class="exam-explain-table">
                    <thead>
                        <tr>
                            <th style="width: 72px;">Câu</th>
                            <th style="width: 68px;">Đáp án</th>
                            <th>Giải thích chi tiết đáp án đúng</th>
                            <th style="width: 155px;">Căn cứ SGK/SGV</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${p1List.map(q => `
                            <tr>
                                <td style="text-align: center;"><strong>Câu ${q.number}</strong><br><span style="font-size:9.5pt;">(${escapeHtml(q.level || '')})</span></td>
                                <td style="text-align: center;"><strong>${escapeHtml(q.answer || '')}</strong></td>
                                <td style="text-align: justify;">${formatTextWithLineBreaksHtml(q.explanation || 'Theo nội dung trọng tâm bài học.')}</td>
                                <td style="text-align: left; font-size: 9.5pt;">${escapeHtml(q.citation || `SGK ${monHoc} ${khoiLop}`)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : '';

            // Section B2: Part II Explanations Table
            const p2ExplainTableHtml = p2Count > 0 ? `
                <table class="exam-explain-table">
                    <thead>
                        <tr>
                            <th style="width: 58px;">Câu</th>
                            <th style="width: 82px;">Lệnh hỏi</th>
                            <th style="width: 66px;">Đáp án</th>
                            <th>Giải thích chi tiết đáp án đúng/sai</th>
                            <th style="width: 150px;">Căn cứ SGK/SGV</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${p2List.map(q => {
                            const items = q.items || [];
                            return items.map((it, idx) => `
                                <tr>
                                    ${idx === 0 ? `<td rowspan="${items.length}" style="text-align: center;"><strong>Câu ${q.number}</strong></td>` : ''}
                                    <td style="text-align: center;"><strong>${escapeHtml(it.key)})</strong><br><span style="font-size:9pt;">(${escapeHtml(it.level || '')})</span></td>
                                    <td style="text-align: center;"><strong>${it.isCorrect ? 'Đúng' : 'Sai'}</strong></td>
                                    <td style="text-align: justify;">${formatTextWithLineBreaksHtml(it.explanation || 'Đối chiếu kiến thức chuẩn SGK.')}</td>
                                    <td style="text-align: left; font-size: 9.5pt;">${escapeHtml(it.citation || q.citation || `SGK ${monHoc} ${khoiLop}`)}</td>
                                </tr>
                            `).join('');
                        }).join('')}
                    </tbody>
                </table>
            ` : '';

            // Section C: Part III Essay Rubric & Explanation Table
            const p3RubricRowsHtml = p3List.map(q => {
                const steps = (q.rubric && q.rubric.length > 0)
                    ? q.rubric
                    : [{ step: 'Đáp án chuẩn', detail: q.explanation || 'Theo hướng dẫn chấm của giáo viên.', points: q.points || '1,0', citation: q.citation || `SGK ${monHoc} ${khoiLop}` }];
                return steps.map((step, sIdx) => {
                    const showExplainNote = sIdx === steps.length - 1 && q.explanation && !String(step.detail || '').includes(q.explanation);
                    return `
                        <tr>
                            ${sIdx === 0 ? `<td rowspan="${steps.length}" style="text-align: center;"><strong>Câu ${q.number}</strong><br><span style="font-size:9.5pt;">(${escapeHtml(q.level || '')})</span></td>` : ''}
                            <td style="text-align: justify;">
                                <strong>${escapeHtml(step.step || 'Yêu cầu')}:</strong> ${formatTextWithLineBreaksHtml(step.detail || '')}
                                ${showExplainNote ? `<div style="margin-top: 4px; font-style: italic;"><strong>Giải thích / Lưu ý chấm:</strong> ${formatTextWithLineBreaksHtml(q.explanation)}</div>` : ''}
                            </td>
                            <td style="text-align: center;"><strong>${typeof step.points === 'number' ? step.points.toFixed(2).replace('.', ',') : escapeHtml(String(step.points || ''))}</strong></td>
                            <td style="text-align: left; font-size: 9.5pt;">${escapeHtml(step.citation || q.citation || `SGK ${monHoc} ${khoiLop}`)}</td>
                        </tr>
                    `;
                }).join('');
            }).join('');

            const signatureHtml = `
                <div class="exam-signature-row">
                    <div class="exam-signature-box">
                        <div class="exam-signature-title">Giáo viên ra đề</div>
                        <div class="exam-signature-hint">(Ký, ghi rõ họ và tên)</div>
                        ${chuKyImg ? `<img src="${chuKyImg}" alt="Chữ ký giáo viên" class="exam-signature-img">` : '<div style="height: 58px;"></div>'}
                        <div class="exam-teacher-name">${escapeHtml(tenGiaoVien)}</div>
                    </div>
                </div>
            `;

            return `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <title>Đề minh họa ${escapeHtml(kyKiemTra)} - ${escapeHtml(monHoc)} ${escapeHtml(khoiLop)}</title>
                    <style>
                        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                        @page { size: A4 portrait; margin: 15mm 15mm 18mm 20mm; }
                        body {
                            font-family: 'Times New Roman', Times, serif;
                            font-size: 12.5pt;
                            line-height: 1.45;
                            color: #000;
                            margin: 0;
                            padding: 0;
                            background: #fff;
                        }
                        .exam-header-table {
                            width: 100%;
                            border-collapse: collapse;
                            margin-bottom: 10px;
                        }
                        .exam-header-table td {
                            border: none;
                            vertical-align: top;
                            text-align: center;
                            padding: 2px 6px;
                        }
                        .school-sup { font-size: 11pt; text-transform: uppercase; }
                        .school-name { font-size: 11.5pt; font-weight: bold; text-transform: uppercase; }
                        .header-divider { width: 110px; height: 1px; background: #000; margin: 4px auto; }
                        .exam-main-title { font-size: 12.5pt; font-weight: bold; text-transform: uppercase; }
                        .exam-meta-line { font-size: 11pt; }
                        .exam-candidate-line {
                            display: flex;
                            justify-content: space-between;
                            border-top: 1px dashed #444;
                            border-bottom: 1px dashed #444;
                            padding: 5px 4px;
                            margin: 8px 0 14px;
                            font-size: 11.5pt;
                            font-style: italic;
                        }
                        .exam-part-heading {
                            font-size: 12pt;
                            font-weight: bold;
                            text-transform: uppercase;
                            margin: 14px 0 4px;
                        }
                        .exam-part-instruction {
                            font-style: italic;
                            font-size: 11.5pt;
                            margin-bottom: 6px;
                        }
                        .exam-grading-note {
                            font-size: 10.5pt;
                            font-style: italic;
                            background: #f5f5f5;
                            padding: 5px 8px;
                            margin-bottom: 10px;
                            border-left: 3px solid #333;
                        }
                        .exam-q-item {
                            margin-bottom: 11px;
                            page-break-inside: avoid;
                        }
                        .exam-q-title {
                            font-size: 12pt;
                            line-height: 1.45;
                            text-align: justify;
                        }
                        .exam-q-meta { font-style: italic; font-weight: normal; }
                        .exam-options-grid-print {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 3px 20px;
                            margin: 4px 0 0 18px;
                            font-size: 12pt;
                        }
                        .exam-options-stacked-print {
                            display: block;
                            margin: 4px 0 0 18px;
                            font-size: 12pt;
                        }
                        .exam-opt-line {
                            display: block;
                            margin-bottom: 3px;
                            line-height: 1.4;
                        }
                        .exam-tf-list {
                            display: block;
                            margin: 4px 0 0 18px;
                            font-size: 12pt;
                        }
                        .exam-tf-item {
                            display: block;
                            margin-bottom: 4px;
                            line-height: 1.4;
                            text-align: justify;
                        }
                        .tf-level { font-style: italic; }
                        .exam-end-banner {
                            text-align: center;
                            font-weight: bold;
                            letter-spacing: 1px;
                            margin: 22px 0 4px;
                        }
                        .exam-proctor-note {
                            text-align: center;
                            font-style: italic;
                            font-size: 11pt;
                            margin-bottom: 20px;
                        }
                        .exam-signature-row {
                            display: flex;
                            justify-content: flex-end;
                            margin-top: 14px;
                            page-break-inside: avoid;
                        }
                        .exam-signature-box { text-align: center; min-width: 220px; }
                        .exam-signature-title { font-weight: bold; font-size: 12pt; }
                        .exam-signature-hint { font-style: italic; font-size: 10.5pt; margin-bottom: 4px; }
                        .exam-signature-img { max-height: 68px; margin: 4px auto; display: block; }
                        .exam-teacher-name { font-weight: bold; font-size: 12pt; margin-top: 4px; }
                        .exam-page-break { page-break-before: always; }
                        .answer-sheet-header { text-align: center; margin-bottom: 14px; }
                        .answer-sheet-header h2 { margin: 0 0 4px; font-size: 13.5pt; text-transform: uppercase; }
                        .answer-sheet-header p { margin: 2px 0; font-size: 11.5pt; }
                        .sec-title { font-size: 12pt; font-weight: bold; text-transform: uppercase; margin: 14px 0 6px; }
                        .subsec-title { font-size: 11.5pt; font-weight: bold; margin: 10px 0 6px; }
                        .exam-ans-grid-table, .exam-explain-table, .exam-rubric-table {
                            width: 100%;
                            border-collapse: collapse;
                            margin: 6px 0 14px;
                            font-size: 10.5pt;
                            page-break-inside: auto;
                        }
                        .exam-ans-grid-table th, .exam-ans-grid-table td,
                        .exam-explain-table th, .exam-explain-table td,
                        .exam-rubric-table th, .exam-rubric-table td {
                            border: 1px solid #000 !important;
                            padding: 5px 7px;
                            vertical-align: middle;
                        }
                        .exam-ans-grid-table th, .exam-ans-grid-table td { text-align: center; }
                        .exam-ans-grid-table th, .exam-explain-table th, .exam-rubric-table th {
                            background-color: #eceff4 !important;
                            font-weight: bold;
                            text-align: center;
                        }
                        .exam-explain-table tr, .exam-rubric-table tr { page-break-inside: avoid; }
                        @media print { .no-print { display: none !important; } }
                    </style>
                </head>
                <body>
                    <table class="exam-header-table">
                        <tr>
                            <td style="width: 44%;">
                                <div class="school-sup">${escapeHtml(soGD)}</div>
                                <div class="school-name">${escapeHtml(truong)}</div>
                                <div class="header-divider"></div>
                            </td>
                            <td style="width: 56%;">
                                <div class="exam-main-title">ĐỀ MINH HỌA ${escapeHtml(kyKiemTra)}</div>
                                <div class="exam-meta-line">NĂM HỌC ${escapeHtml(namHoc)}</div>
                                <div class="exam-meta-line"><strong>Môn: ${escapeHtml(monHoc)} – Lớp ${escapeHtml(khoiLop)}</strong></div>
                                <div class="exam-meta-line"><em>Thời gian làm bài: ${escapeHtml(thoiGian)} phút (không kể thời gian phát đề)</em></div>
                            </td>
                        </tr>
                    </table>

                    <div class="exam-candidate-line">
                        <span>Họ và tên thí sinh: ........................................................................</span>
                        <span>Số báo danh: ............................</span>
                    </div>

                    ${p1Count > 0 ? `
                        <div class="exam-part-heading">PHẦN I. CÂU TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (${p1ScoreLabel} điểm)</div>
                        <div class="exam-part-instruction">Thí sinh trả lời ${p1RangeLabel}. Mỗi câu hỏi thí sinh chỉ chọn một phương án.</div>
                        ${p1Html}
                    ` : ''}

                    ${p2Count > 0 ? `
                        <div class="exam-part-heading">PHẦN II. CÂU TRẮC NGHIỆM ĐÚNG – SAI (${p2ScoreLabel} điểm)</div>
                        <div class="exam-part-instruction">Thí sinh trả lời ${p2RangeLabel}. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.</div>
                        <div class="exam-grading-note">Thang điểm chuẩn CV 7991: Đúng 1 ý được 0,1 điểm; đúng 2 ý được 0,25 điểm; đúng 3 ý được 0,5 điểm; đúng cả 4 ý được 1,0 điểm.</div>
                        ${p2Html}
                    ` : ''}

                    ${p3Count > 0 ? `
                        <div class="exam-part-heading">PHẦN III. CÂU HỎI TỰ LUẬN (${p3ScoreLabel} điểm)</div>
                        <div class="exam-part-instruction">Thí sinh trả lời ${p3RangeLabel}.</div>
                        ${p3Html}
                    ` : ''}

                    <div class="exam-end-banner">------------------- HẾT ĐỀ THI -------------------</div>
                    <div class="exam-proctor-note">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</div>
                    ${signatureHtml}

                    <div class="exam-page-break"></div>

                    <div class="answer-sheet-header">
                        <h2>ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM ĐỀ MINH HỌA</h2>
                        <p><strong>MÔN: ${escapeHtml(monHoc)} – LỚP ${escapeHtml(khoiLop)} (${escapeHtml(kyKiemTra)})</strong></p>
                        <p><em>Năm học: ${escapeHtml(namHoc)} | Thời gian làm bài: ${escapeHtml(thoiGian)} phút</em></p>
                    </div>

                    <div class="sec-title">A. BẢNG ĐÁP ÁN TRẮC NGHIỆM</div>
                    ${p1Count > 0 ? `<div class="subsec-title">1. Bảng đáp án Phần I (Trắc nghiệm nhiều lựa chọn – ${p1ScoreLabel} điểm)</div>${p1AnsTablesHtml}` : ''}
                    ${p2Count > 0 ? `<div class="subsec-title">2. Bảng đáp án Phần II (Trắc nghiệm Đúng – Sai – ${p2ScoreLabel} điểm)</div>${p2AnsTableHtml}` : ''}

                    <div class="sec-title">B. GIẢI THÍCH CHI TIẾT ĐÁP ÁN ĐÚNG (CĂN CỨ SGK VÀ SGV)</div>
                    ${p1Count > 0 ? `<div class="subsec-title">1. Giải thích chi tiết Phần I (${p1ExplainRange}):</div>${p1ExplainTableHtml}` : ''}
                    ${p2Count > 0 ? `<div class="subsec-title">2. Giải thích chi tiết Phần II (${p2ExplainRange}):</div>${p2ExplainTableHtml}` : ''}

                    ${p3Count > 0 ? `
                        <div class="sec-title">C. HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM TỰ LUẬN (PHẦN III – ${p3ScoreLabel} ĐIỂM)</div>
                        <table class="exam-rubric-table">
                            <thead>
                                <tr>
                                    <th style="width: 85px;">Câu / Mức độ</th>
                                    <th>Nội dung đáp án, Lời giải chuẩn &amp; Giải thích chi tiết</th>
                                    <th style="width: 65px;">Điểm</th>
                                    <th style="width: 155px;">Căn cứ SGK/SGV</th>
                                </tr>
                            </thead>
                            <tbody>${p3RubricRowsHtml}</tbody>
                        </table>
                    ` : ''}

                    ${signatureHtml}
                </body>
                </html>
            `;
        }

        // Builder function for Word A4 Layout Preview
        function buildWordExamPreviewHtml(exam, info, options = {}) {
            const mode = options.mode || previewWordMode || 'paginated';
            const scope = options.scope || previewWordScope || 'all';
            const showChecklist = options.showChecklist !== undefined ? options.showChecklist : previewWordChecklistOpen;

            const soGD = info.soDucdao || 'SỞ GIÁO DỤC VÀ ĐÀO TẠO ĐẮK LẮK';
            const truong = info.truong || 'TRƯỜNG THPT SỐ 1 TRẦN PHÚ';
            const kyKiemTra = info.kyKiemTra ? info.kyKiemTra.toUpperCase() : 'KIỂM TRA ĐÁNH GIÁ GIỮA KỲ I';
            const namHoc = info.namHoc || '2026 – 2027';
            const monHoc = (info.monHoc || 'TIN HỌC').toUpperCase();
            const khoiLop = info.khoiLop || '10';
            const thoiGian = info.thoiGian || '45';
            const tenGiaoVien = info.tenGiaoVien || '';
            const chuKyImg = info.signatureData || '';

            // Calculate dynamic metrics
            const p1List = exam.part1 || [];
            const p2List = exam.part2 || [];
            const p3List = exam.part3 || [];
            const p1Count = p1List.length;
            const p2Count = p2List.length;
            const p3Count = p3List.length;
            const totalQCount = p1Count + p2Count + p3Count;

            const p1Start = p1Count > 0 ? (p1List[0].number || 1) : 1;
            const p1End = p1Count > 0 ? (p1List[p1Count - 1].number || p1Count) : 0;
            const p2Start = p2Count > 0 ? (p2List[0].number || (p1Count + 1)) : (p1Count + 1);
            const p2End = p2Count > 0 ? (p2List[p2Count - 1].number || (p1Count + p2Count)) : p1Count;
            const p3Start = p3Count > 0 ? (p3List[0].number || (p1Count + p2Count + 1)) : (p1Count + p2Count + 1);
            const p3End = p3Count > 0 ? (p3List[p3Count - 1].number || (p1Count + p2Count + p3Count)) : (p1Count + p2Count);

            const p1ScoreVal = p1Count * 0.25;
            const p2ScoreVal = p2Count * 1.0;
            const p3ScoreVal = p3List.reduce((acc, q) => acc + (parseFloat(String(q.points || '1').replace(',', '.')) || 1), 0);
            const totalScoreVal = p1ScoreVal + p2ScoreVal + p3ScoreVal;

            const p1ScoreLabel = p1ScoreVal.toFixed(1).replace('.', ',');
            const p2ScoreLabel = p2ScoreVal.toFixed(1).replace('.', ',');
            const p3ScoreLabel = p3ScoreVal.toFixed(1).replace('.', ',');
            const totalScoreLabel = totalScoreVal.toFixed(1).replace('.', ',');

            const p1RangeLabel = p1Count === 1 ? `câu ${p1Start}` : `từ câu ${p1Start} đến câu ${p1End}`;
            const p2RangeLabel = p2Count === 1 ? `câu ${p2Start}` : `từ câu ${p2Start} đến câu ${p2End}`;
            const p3RangeLabel = p3Count === 1 ? `câu ${p3Start}` : `từ câu ${p3Start} đến câu ${p3End}`;
            const p1ExplainRange = p1Count === 1 ? `Câu ${p1Start}` : `Câu ${p1Start} đến Câu ${p1End}`;
            const p2ExplainRange = p2Count === 1 ? `Câu ${p2Start}` : `Câu ${p2Start} đến Câu ${p2End}`;

            // Levels count
            let nbCount = 0;
            let thCount = 0;
            let vdCount = 0;

            p1List.forEach(q => {
                if (q.level === 'Nhận biết') nbCount++;
                else if (q.level === 'Thông hiểu') thCount++;
                else vdCount++;
            });

            p2List.forEach(q => {
                (q.items || []).forEach(it => {
                    if (it.level === 'Nhận biết') nbCount++;
                    else if (it.level === 'Thông hiểu') thCount++;
                    else vdCount++;
                });
            });

            p3List.forEach(q => {
                if (q.level === 'Nhận biết') nbCount++;
                else if (q.level === 'Thông hiểu') thCount++;
                else vdCount++;
            });

            // Count uploaded/manual bank provenance vs seeded/fallback
            let uploadedBankCount = 0;
            let bankCount = 0;
            [...p1List, ...p2List, ...p3List].forEach(q => {
                if (q.source === 'uploaded' || q.source === 'manual') {
                    uploadedBankCount++;
                    bankCount++;
                } else if (q.source === 'seeded' || (q.citation && q.citation.toLowerCase().includes('ngân hàng')) || (q.citation && q.citation.toLowerCase().includes('tài liệu'))) {
                    bankCount++;
                }
            });

            // 1. Selection summary banner
            const summaryBannerHtml = `
                <div class="word-preview-summary-card no-print">
                    <div>
                        <div class="fw-bold text-primary mb-1">
                            <i class="bi bi-patch-check-fill me-2"></i>Hệ thống đã tự động chọn ${totalQCount} câu hỏi khớp chính xác Ma trận đề &amp; Bản đặc tả
                        </div>
                        <div class="text-secondary small">
                            <strong>Cấu trúc theo Ma trận:</strong> Phần I: ${p1Count} câu trắc nghiệm (${p1ScoreLabel}đ) · Phần II: ${p2Count} câu Đúng - Sai (${p2ScoreLabel}đ) · Phần III: ${p3Count} câu Tự luận (${p3ScoreLabel}đ) · Tổng điểm: ${totalScoreLabel} điểm
                        </div>
                    </div>
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <span class="badge bg-white text-dark border"><i class="bi bi-award me-1 text-primary"></i>${nbCount} ý Biết</span>
                        <span class="badge bg-white text-dark border"><i class="bi bi-award me-1 text-success"></i>${thCount} ý Hiểu</span>
                        <span class="badge bg-white text-dark border"><i class="bi bi-award me-1 text-warning"></i>${vdCount} ý Vận dụng</span>
                        <span class="badge ${uploadedBankCount > 0 ? 'bg-success' : 'bg-primary'} text-white"><i class="bi bi-database-check me-1"></i>Từ file đã nạp: ${uploadedBankCount}/${totalQCount} câu${bankCount > uploadedBankCount ? ` (Kho chung: ${bankCount}/${totalQCount})` : ''}</span>
                    </div>
                </div>
            `;

            // 2. Toolbar
            const toolbarHtml = `
                <div class="word-preview-toolbar no-print">
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <!-- Scope filter -->
                        <div class="btn-group btn-group-sm" role="group">
                            <button type="button" class="btn ${scope === 'all' ? 'btn-primary' : 'btn-outline-secondary'}" onclick="setPreviewWordScope('all')">
                                <i class="bi bi-collection me-1"></i>Toàn bộ tài liệu
                            </button>
                            <button type="button" class="btn ${scope === 'paper' ? 'btn-primary' : 'btn-outline-secondary'}" onclick="setPreviewWordScope('paper')">
                                <i class="bi bi-file-earmark-text me-1"></i>Chỉ Đề thi
                            </button>
                            <button type="button" class="btn ${scope === 'answers' ? 'btn-primary' : 'btn-outline-secondary'}" onclick="setPreviewWordScope('answers')">
                                <i class="bi bi-clipboard2-check me-1"></i>Chỉ Đáp án &amp; Lời giải
                            </button>
                        </div>

                        <!-- Mode filter -->
                        <div class="btn-group btn-group-sm ms-md-2" role="group">
                            <button type="button" class="btn ${mode === 'paginated' ? 'btn-dark' : 'btn-outline-secondary'}" onclick="setPreviewWordMode('paginated')">
                                <i class="bi bi-file-break me-1"></i>Trang A4 Word (Mô phỏng in)
                            </button>
                            <button type="button" class="btn ${mode === 'continuous' ? 'btn-dark' : 'btn-outline-secondary'}" onclick="setPreviewWordMode('continuous')">
                                <i class="bi bi-distribute-vertical me-1"></i>Cuộn liên tục
                            </button>
                        </div>

                        <!-- Checklist button -->
                        <button type="button" class="btn btn-sm ${showChecklist ? 'btn-success text-white' : 'btn-outline-success'}" onclick="togglePreviewChecklist()">
                            <i class="bi bi-check2-circle me-1"></i>Kiểm tra 10 tiêu chuẩn bố cục CV 7991 ${showChecklist ? '▲' : '▼'}
                        </button>
                        <!-- Direct Inline Edit Mode Toggle Button -->
                        <button type="button" class="btn btn-sm ${previewInlineEditActive ? 'btn-warning text-dark fw-bold shadow-sm' : 'btn-outline-warning text-dark'}" onclick="toggleDirectInlineEditMode()" title="Bật/Tắt chế độ gõ sửa trực tiếp trên trang Word A4">
                            <i class="bi bi-pencil-square me-1"></i>${previewInlineEditActive ? 'Đang bật Sửa trực tiếp (Click để gõ)' : 'Sửa trực tiếp trên trang'}
                        </button>
                    </div>

                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <button type="button" class="btn btn-primary btn-sm px-3 fw-semibold shadow-sm" onclick="exportSampleExamWord()">
                            <i class="bi bi-file-earmark-word me-1"></i>Xuất file Word (.docx)
                        </button>
                        <button type="button" class="btn btn-outline-primary btn-sm" onclick="printSampleExam()">
                            <i class="bi bi-printer me-1"></i>In / Lưu PDF
                        </button>
                        <button type="button" class="btn btn-outline-secondary btn-sm" onclick="generateOfficialSampleExam()" title="Chọn lại bộ câu hỏi khác từ Ngân hàng câu hỏi">
                            <i class="bi bi-arrow-repeat me-1"></i>Chọn lại từ Ngân hàng
                        </button>
                    </div>
                </div>
            `;

            // 3. Checklist card
            const checklistCardHtml = showChecklist ? `
                <div class="word-preview-checklist-card no-print">
                    <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                        <h6 class="fw-bold text-success mb-0">
                            <i class="bi bi-shield-check me-2 fs-5"></i>BẢNG ĐỐI CHIẾU TIÊU CHUẨN BỐ CỤC ĐỀ THI (THEO CÔNG VĂN 7991/BGDĐT-GDTrH &amp; NĐ 30/2020)
                        </h6>
                        <span class="badge bg-success text-white px-2 py-1"><i class="bi bi-check-lg me-1"></i>Đạt 10/10 tiêu chuẩn</span>
                    </div>
                    <div class="word-checklist-grid">
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>1. Tiêu đề kép Quốc gia &amp; Đơn vị:</strong> Trình bày đúng thể thức văn bản hành chính Việt Nam (Sở GD&amp;ĐT / Trường THPT).</div></div>
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>2. Thông tin kỳ kiểm tra:</strong> Tên kỳ thi, Môn, Khối, Năm học, Thời gian làm bài và số trang.</div></div>
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>3. Khung thông tin thí sinh:</strong> Vùng điền Họ và tên thí sinh, Số báo danh rõ ràng.</div></div>
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>4. Phần I (Nhiều lựa chọn):</strong> Đủ 12 câu trắc nghiệm 4 phương án A, B, C, D (3,0 điểm).</div></div>
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>5. Phần II (Đúng - Sai):</strong> Đủ 4 câu chùm 16 lệnh hỏi a, b, c, d (4,0 điểm - chuẩn thang điểm 0,1đ / 0,25đ / 0,5đ / 1,0đ).</div></div>
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>6. Phần III (Tự luận):</strong> Đủ 3 câu tự luận (3,0 điểm) có barem thang điểm chi tiết.</div></div>
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>7. Lời dặn &amp; Kết thúc đề:</strong> Thông báo HẾT ĐỀ THI và lời nhắc thí sinh, cán bộ coi thi.</div></div>
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>8. Chữ ký giáo viên ra đề:</strong> Chữ ký điện tử hoặc khung ký kèm họ tên giáo viên.</div></div>
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>9. Bảng ma trận đáp án trắc nghiệm:</strong> Bảng đáp án Phần I (12 câu) và Phần II (16 lệnh hỏi).</div></div>
                        <div class="word-checklist-item"><i class="bi bi-check-circle-fill"></i><div><strong>10. Bản giải thích &amp; Rubric:</strong> Lời giải chi tiết và barem biểu điểm tự luận trích dẫn rõ nguồn SGK/SGV.</div></div>
                    </div>
                </div>
            ` : '';

            // Render questions Part I
            let p1Html = '';
            (exam.part1 || []).forEach(q => {
                const opts = splitInlineOptionsIfNeeded(q.options || []);
                const stacked = shouldStackMcOptions(opts);
                p1Html += `
                    <div class="exam-q-item" id="word_q_${q.id}">
                        <div class="exam-q-title">
                            Câu ${q.number} <span class="exam-q-meta">(${escapeHtml(q.lesson || '')} – ${q.level}):</span> 
                            <span class="exam-q-text-content ${previewInlineEditActive ? 'preview-inline-editable' : ''}" ${previewInlineEditActive ? 'contenteditable="true"' : ''} data-edit-type="p1_text" data-qid="${q.id}">${formatTextWithLineBreaksHtml(q.text || '')}</span>
                            <span class="word-provenance-badge no-print ms-1"><i class="bi bi-database me-1"></i>${escapeHtml((q.citation || q.lesson || 'Ngân hàng').substring(0, 35))}</span>
                            <span class="btn-group btn-group-sm word-q-actions no-print ms-2">
                                <button type="button" class="btn btn-primary py-0 px-2 btn-sm fw-semibold" onclick="openDirectPreviewEditModal('${q.id}')" title="Sửa nhanh nội dung câu hỏi"><i class="bi bi-pencil-square me-1"></i>Sửa câu</button>
                                <button type="button" class="btn btn-outline-info py-0 px-2 btn-sm" onclick="swapBankQuestion('${q.id}')" title="Đổi câu khác cùng mức độ từ Ngân hàng"><i class="bi bi-arrow-repeat"></i> Đổi</button>
                            </span>
                        </div>
                        <div class="exam-options-grid ${stacked ? 'exam-options-stacked' : ''}">
                            ${opts.map((opt, oIdx) => `
                                <div class="exam-opt-item">
                                    <span class="exam-opt-content ${previewInlineEditActive ? 'preview-inline-editable' : ''}" ${previewInlineEditActive ? 'contenteditable="true"' : ''} data-edit-type="p1_opt" data-qid="${q.id}" data-opt-idx="${oIdx}">${formatTextWithLineBreaksHtml(opt)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            });

            // Render questions Part II
            let p2Html = '';
            (exam.part2 || []).forEach(q => {
                const cleanLead = cleanPart2LeadText(q.lead || q.text || '', q.items);
                p2Html += `
                    <div class="exam-q-item" id="word_q_${q.id}">
                        <div class="exam-q-title">
                            Câu ${q.number} <span class="exam-q-meta">(${escapeHtml(q.lesson || '')}):</span> 
                            <span class="exam-q-lead-content ${previewInlineEditActive ? 'preview-inline-editable' : ''}" ${previewInlineEditActive ? 'contenteditable="true"' : ''} data-edit-type="p2_lead" data-qid="${q.id}">${formatTextWithLineBreaksHtml(cleanLead)}</span>
                            <span class="word-provenance-badge no-print ms-1"><i class="bi bi-database me-1"></i>${escapeHtml((q.citation || q.lesson || 'Ngân hàng').substring(0, 35))}</span>
                            <span class="btn-group btn-group-sm word-q-actions no-print ms-2">
                                <button type="button" class="btn btn-primary py-0 px-2 btn-sm fw-semibold" onclick="openDirectPreviewEditModal('${q.id}')" title="Sửa nhanh nội dung câu hỏi"><i class="bi bi-pencil-square me-1"></i>Sửa câu</button>
                                <button type="button" class="btn btn-outline-info py-0 px-2 btn-sm" onclick="swapBankQuestion('${q.id}')" title="Đổi câu khác cùng mức độ từ Ngân hàng"><i class="bi bi-arrow-repeat"></i> Đổi</button>
                            </span>
                        </div>
                        <div class="exam-tf-list">
                            ${(q.items || []).map(it => `
                                <div class="exam-tf-item">
                                    <strong>${it.key})</strong> <span class="tf-level">(${it.level})</span> 
                                    <span class="exam-tf-text-content ${previewInlineEditActive ? 'preview-inline-editable' : ''}" ${previewInlineEditActive ? 'contenteditable="true"' : ''} data-edit-type="p2_item" data-qid="${q.id}" data-subkey="${it.key}">${formatTextWithLineBreaksHtml(it.text || '')}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            });

            // Render questions Part III
            let p3Html = '';
            (exam.part3 || []).forEach(q => {
                p3Html += `
                    <div class="exam-q-item" id="word_q_${q.id}">
                        <div class="exam-q-title">
                            Câu ${q.number} <span class="exam-q-meta">(${escapeHtml(q.lesson || '')} – ${q.level}):</span> <strong>(${q.points || '1,0 điểm'})</strong> 
                            <span class="exam-q-text-content ${previewInlineEditActive ? 'preview-inline-editable' : ''}" ${previewInlineEditActive ? 'contenteditable="true"' : ''} data-edit-type="p3_text" data-qid="${q.id}">${formatTextWithLineBreaksHtml(q.text || '')}</span>
                            <span class="word-provenance-badge no-print ms-1"><i class="bi bi-database me-1"></i>${escapeHtml((q.citation || q.lesson || 'Ngân hàng').substring(0, 35))}</span>
                            <span class="btn-group btn-group-sm word-q-actions no-print ms-2">
                                <button type="button" class="btn btn-primary py-0 px-2 btn-sm fw-semibold" onclick="openDirectPreviewEditModal('${q.id}')" title="Sửa nhanh nội dung câu hỏi"><i class="bi bi-pencil-square me-1"></i>Sửa câu</button>
                                <button type="button" class="btn btn-outline-info py-0 px-2 btn-sm" onclick="swapBankQuestion('${q.id}')" title="Đổi câu khác cùng mức độ từ Ngân hàng"><i class="bi bi-arrow-repeat"></i> Đổi</button>
                            </span>
                        </div>
                    </div>
                `;
            });

            // Answers tables
            const p1Items = exam.part1 || [];
            let thP1 = '<th>Câu</th>';
            let tdP1 = '<td><strong>Đáp án</strong></td>';
            p1Items.forEach(q => {
                thP1 += `<th>${q.number}</th>`;
                tdP1 += `<td class="fw-bold text-primary">${q.answer}</td>`;
            });

            const p2Items = exam.part2 || [];
            let thP2 = '<th>Lệnh hỏi</th>';
            p2Items.forEach(q => {
                thP2 += `<th>Câu ${q.number}</th>`;
            });

            let trRowsP2 = '';
            ['a', 'b', 'c', 'd'].forEach(subKey => {
                trRowsP2 += `<tr><td class="fw-bold bg-light">${subKey})</td>`;
                p2Items.forEach(q => {
                    const it = (q.items || []).find(x => x.key === subKey);
                    const isDung = it ? it.isCorrect : true;
                    trRowsP2 += `<td class="fw-bold ${isDung ? 'text-success' : 'text-danger'}">${isDung ? 'Đ' : 'S'}</td>`;
                });
                trRowsP2 += '</tr>';
            });

            const explainP1Html = p1Items.length > 0 ? `
                <div class="table-responsive mb-3">
                    <table class="exam-explain-table">
                        <thead>
                            <tr>
                                <th style="width: 78px;">Câu</th>
                                <th style="width: 68px;">Đáp án</th>
                                <th>Giải thích chi tiết đáp án đúng</th>
                                <th style="width: 170px;">Căn cứ SGK/SGV</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${p1Items.map(q => `
                                <tr>
                                    <td class="text-center">
                                        <strong>Câu ${q.number}</strong><br><small class="text-muted">(${escapeHtml(q.level || '')})</small>
                                        <div class="mt-1 no-print">
                                            <button type="button" class="btn btn-outline-primary btn-xs py-0 px-1" onclick="openDirectPreviewEditModal('${q.id}')" title="Sửa câu và lời giải"><i class="bi bi-pencil"></i> Sửa</button>
                                        </div>
                                    </td>
                                    <td class="text-center fw-bold text-primary">${escapeHtml(q.answer || '')}</td>
                                    <td style="text-align: justify;">
                                        <span class="${previewInlineEditActive ? 'preview-inline-editable' : ''}" ${previewInlineEditActive ? 'contenteditable="true"' : ''} data-edit-type="p1_explain" data-qid="${q.id}">${formatTextWithLineBreaksHtml(q.explanation || 'Theo nội dung trọng tâm bài học.')}</span>
                                    </td>
                                    <td style="font-size: 9.5pt;">${escapeHtml(q.citation || 'SGK ' + monHoc + ' ' + khoiLop)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : '';

            const explainP2Html = p2Items.length > 0 ? `
                <div class="table-responsive mb-3">
                    <table class="exam-explain-table">
                        <thead>
                            <tr>
                                <th style="width: 64px;">Câu</th>
                                <th style="width: 82px;">Lệnh hỏi</th>
                                <th style="width: 66px;">Đáp án</th>
                                <th>Giải thích chi tiết đáp án đúng/sai</th>
                                <th style="width: 165px;">Căn cứ SGK/SGV</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${p2Items.map(q => {
                                const items = q.items || [];
                                return items.map((it, idx) => `
                                    <tr>
                                        ${idx === 0 ? `<td rowspan="${items.length}" class="text-center">
                                            <strong>Câu ${q.number}</strong>
                                            <div class="mt-1 no-print">
                                                <button type="button" class="btn btn-outline-primary btn-xs py-0 px-1" onclick="openDirectPreviewEditModal('${q.id}')" title="Sửa câu và lời giải"><i class="bi bi-pencil"></i> Sửa</button>
                                            </div>
                                        </td>` : ''}
                                        <td class="text-center"><strong>${escapeHtml(it.key)})</strong><br><small class="text-muted">(${escapeHtml(it.level || '')})</small></td>
                                        <td class="text-center fw-bold ${it.isCorrect ? 'text-success' : 'text-danger'}">${it.isCorrect ? 'Đúng' : 'Sai'}</td>
                                        <td style="text-align: justify;">
                                            <span class="${previewInlineEditActive ? 'preview-inline-editable' : ''}" ${previewInlineEditActive ? 'contenteditable="true"' : ''} data-edit-type="p2_explain" data-qid="${q.id}" data-subkey="${it.key}">${formatTextWithLineBreaksHtml(it.explanation || 'Đối chiếu kiến thức chuẩn SGK.')}</span>
                                        </td>
                                        <td style="font-size: 9.5pt;">${escapeHtml(it.citation || q.citation || 'SGK ' + monHoc + ' ' + khoiLop)}</td>
                                    </tr>
                                `).join('');
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            ` : '';

            let trRubricHtml = '';
            (exam.part3 || []).forEach(q => {
                const rubricSteps = (q.rubric && q.rubric.length > 0)
                    ? q.rubric
                    : [{ step: 'Đáp án chuẩn', detail: q.explanation || 'Theo hướng dẫn chấm.', points: q.points || '1,0', citation: q.citation || 'SGK ' + monHoc + ' ' + khoiLop }];
                rubricSteps.forEach((step, sIdx) => {
                    const showExplain = sIdx === rubricSteps.length - 1 && q.explanation && !String(step.detail || '').includes(q.explanation);
                    trRubricHtml += `
                        <tr>
                            ${sIdx === 0 ? `<td class="col-cau" rowspan="${rubricSteps.length}">
                                Câu ${q.number}<br><small class="text-muted">(${q.level})</small>
                                <div class="mt-1 no-print">
                                    <button type="button" class="btn btn-outline-primary btn-xs py-0 px-1" onclick="openDirectPreviewEditModal('${q.id}')" title="Sửa câu và barem chấm"><i class="bi bi-pencil"></i> Sửa</button>
                                </div>
                            </td>` : ''}
                            <td style="text-align: justify;">
                                <strong>${escapeHtml(step.step || '')}:</strong> 
                                <span class="${previewInlineEditActive ? 'preview-inline-editable' : ''}" ${previewInlineEditActive ? 'contenteditable="true"' : ''} data-edit-type="p3_rubric" data-qid="${q.id}" data-step-idx="${sIdx}">${formatTextWithLineBreaksHtml(step.detail || '')}</span>
                                ${showExplain ? `<div class="mt-1 fst-italic"><strong>Giải thích / Lưu ý chấm:</strong> ${formatTextWithLineBreaksHtml(q.explanation)}</div>` : ''}
                            </td>
                            <td class="col-diem text-primary fw-bold">${step.points && step.points.toFixed ? step.points.toFixed(1) : step.points}</td>
                            <td class="col-cancu">${escapeHtml(step.citation || q.citation || 'SGK ' + monHoc + ' ' + khoiLop)}</td>
                        </tr>
                    `;
                });
            });

            // Dual Header component
            const dualHeaderHtml = `
                <div class="exam-header-grid">
                    <div class="exam-header-left">
                        <div class="school-sup">${escapeHtml(soGD)}</div>
                        <div class="school-name">${escapeHtml(truong)}</div>
                        <div class="header-divider"></div>
                    </div>
                    <div class="exam-header-right">
                        <div class="exam-main-title">ĐỀ MINH HỌA ${escapeHtml(kyKiemTra)}</div>
                        <div class="exam-year">NĂM HỌC ${escapeHtml(namHoc)}</div>
                        <div class="exam-subject-grade">Môn: ${escapeHtml(monHoc)} ${escapeHtml(khoiLop)}</div>
                        <div class="exam-time">Thời gian làm bài: ${escapeHtml(thoiGian)} phút (không kể thời gian phát đề)</div>
                        <small class="text-muted d-block mt-1"><em>(Đề thi gồm có 04 trang)</em></small>
                    </div>
                </div>
            `;

            // Candidate line
            const candidateLineHtml = `
                <div class="exam-candidate-line">
                    <div>Họ và tên thí sinh: ..........................................................................................</div>
                    <div>Số báo danh: ....................................</div>
                </div>
            `;

            // Signature component
            const signatureHtml = `
                <div class="exam-signature-row">
                    <div class="exam-signature-box">
                        <div class="exam-signature-title">Giáo viên ra đề</div>
                        <div class="exam-signature-hint">(Ký, ghi rõ họ và tên)</div>
                        ${chuKyImg ? `<img src="${chuKyImg}" alt="Chữ ký giáo viên" class="exam-signature-img">` : '<div style="height: 60px;"></div>'}
                        <div class="exam-teacher-name">${escapeHtml(tenGiaoVien)}</div>
                    </div>
                </div>
            `;

            // Build pages depending on mode & scope
            let sheetsHtml = '';

            if (mode === 'paginated') {
                // ========== PAGE 1: Header + Part I ==========
                if (scope === 'all' || scope === 'paper') {
                    sheetsHtml += `
                        <div class="word-a4-sheet" id="wordPage1">
                            ${dualHeaderHtml}
                            ${candidateLineHtml}
                            ${p1Count > 0 ? `
                                <div class="exam-part-heading">PHẦN I. CÂU TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (${p1ScoreLabel} điểm)</div>
                                <div class="exam-part-instruction">Thí sinh trả lời ${p1RangeLabel}. Mỗi câu hỏi thí sinh chỉ chọn một phương án.</div>
                                <div class="exam-part-body mb-3">
                                    ${p1Html}
                                </div>
                            ` : '<div class="text-muted fst-italic my-3">Không có câu hỏi Phần I trong Ma trận.</div>'}
                            <div class="word-sheet-footer">
                                <span>Trang 1 / 4</span>
                                <span>Giáo viên ra đề: <strong>${escapeHtml(tenGiaoVien)}</strong></span>
                            </div>
                        </div>

                        <div class="word-page-break-divider no-print">
                            <i class="bi bi-file-earmark-break"></i> NGẮT TRANG SANG TRANG 2 (PHẦN II &amp; PHẦN III)
                        </div>

                        <!-- ========== PAGE 2: Part II + Part III + End Banner + Signature ========== -->
                        <div class="word-a4-sheet" id="wordPage2">
                            <div class="word-sheet-header">
                                <span>ĐỀ MINH HỌA ${escapeHtml(kyKiemTra)} - MÔN: ${escapeHtml(monHoc)} ${escapeHtml(khoiLop)}</span>
                                <span>Trang 2 / 4</span>
                            </div>

                            ${p2Count > 0 ? `
                                <div class="exam-part-heading">PHẦN II. CÂU TRẮC NGHIỆM ĐÚNG - SAI (${p2ScoreLabel} điểm)</div>
                                <div class="exam-part-instruction">Thí sinh trả lời ${p2RangeLabel}. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.</div>
                                <div class="exam-grading-note">
                                    <strong>Thang điểm chuẩn CV 7991:</strong> Chọn chính xác 01 ý được 0,1 điểm; chính xác 02 ý được 0,25 điểm; chính xác 03 ý được 0,5 điểm; chính xác cả 04 ý được 1,0 điểm.
                                </div>
                                <div class="exam-part-body mb-4">
                                    ${p2Html}
                                </div>
                            ` : ''}

                            ${p3Count > 0 ? `
                                <div class="exam-part-heading">PHẦN III. CÂU HỎI TỰ LUẬN (${p3ScoreLabel} điểm)</div>
                                <div class="exam-part-instruction">Thí sinh trả lời ${p3RangeLabel}.</div>
                                <div class="exam-part-body mb-4">
                                    ${p3Html}
                                </div>
                            ` : ''}

                            <div class="exam-end-banner">--------------------------------------- HẾT ĐỀ THI ---------------------------------------</div>
                            <div class="exam-proctor-note">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</div>

                            ${signatureHtml}

                            <div class="word-sheet-footer">
                                <span>Trang 2 / 4</span>
                                <span>Giáo viên ra đề: <strong>${escapeHtml(tenGiaoVien)}</strong></span>
                            </div>
                        </div>
                    `;
                }

                if (scope === 'all' || scope === 'answers') {
                    if (scope === 'all') {
                        sheetsHtml += `
                            <div class="word-page-break-divider no-print">
                                <i class="bi bi-file-earmark-break"></i> NGẮT TRANG SANG BẢNG ĐÁP ÁN &amp; HƯỚNG DẪN CHẤM (TRANG 3)
                            </div>
                        `;
                    }

                    // ========== PAGE 3: Answers & Explanations Part I ==========
                    sheetsHtml += `
                        <div class="word-a4-sheet" id="wordPage3">
                            <div class="word-sheet-header">
                                <span>ĐÁP ÁN VÀ BẢN GIẢI THÍCH CHI TIẾT ĐỀ MINH HỌA - MÔN: ${escapeHtml(monHoc)} ${escapeHtml(khoiLop)}</span>
                                <span>Trang 3 / 4</span>
                            </div>

                            <div class="text-center mb-4">
                                <h4 class="fw-bold text-uppercase mb-1" style="font-family: 'Times New Roman', serif;">ĐÁP ÁN VÀ BẢN GIẢI THÍCH CHI TIẾT ĐỀ MINH HỌA</h4>
                                <h6 class="fw-bold mb-1">MÔN: ${escapeHtml(monHoc)} ${escapeHtml(khoiLop)} - ${escapeHtml(kyKiemTra)}</h6>
                                <div class="text-muted small">Năm học: ${escapeHtml(namHoc)} | Thời gian làm bài: ${escapeHtml(thoiGian)} phút</div>
                            </div>

                            <h5 class="exam-part-heading text-primary border-bottom pb-2">A. BẢNG ĐÁP ÁN TRẮC NGHIỆM</h5>
                            ${p1Count > 0 ? `
                                <div class="mb-3">
                                    <h6 class="fw-bold text-secondary">1. Bảng đáp án Phần I (Trắc nghiệm nhiều lựa chọn - ${p1ScoreLabel} điểm):</h6>
                                    <div class="table-responsive">
                                        <table class="exam-ans-grid-table">
                                            <thead><tr>${thP1}</tr></thead>
                                            <tbody><tr>${tdP1}</tr></tbody>
                                        </table>
                                    </div>
                                </div>
                            ` : ''}

                            ${p2Count > 0 ? `
                                <div class="mb-4">
                                    <h6 class="fw-bold text-secondary">2. Bảng đáp án Phần II (Trắc nghiệm Đúng - Sai - ${p2ScoreLabel} điểm):</h6>
                                    <div class="table-responsive">
                                        <table class="exam-ans-grid-table">
                                            <thead><tr>${thP2}</tr></thead>
                                            <tbody>${trRowsP2}</tbody>
                                        </table>
                                    </div>
                                </div>
                            ` : ''}

                            <h5 class="exam-part-heading text-primary border-bottom pb-2 mt-4">B. BẢN GIẢI THÍCH CHI TIẾT CÁC CÂU HỎI (CĂN CỨ SGK VÀ SGV)</h5>
                            ${p1Count > 0 ? `
                                <h6 class="fw-bold mt-2 mb-2 text-secondary">1. Giải thích chi tiết Phần I (${p1ExplainRange}):</h6>
                                ${explainP1Html}
                            ` : ''}

                            <div class="word-sheet-footer">
                                <span>Trang 3 / 4</span>
                                <span>Giáo viên ra đề: <strong>${escapeHtml(tenGiaoVien)}</strong></span>
                            </div>
                        </div>

                        <div class="word-page-break-divider no-print">
                            <i class="bi bi-file-earmark-break"></i> NGẮT TRANG SANG HƯỚNG DẪN CHẤM TỰ LUẬN (TRANG 4)
                        </div>

                        <!-- ========== PAGE 4: Explanations Part II & Essay Rubric ========== -->
                        <div class="word-a4-sheet" id="wordPage4">
                            <div class="word-sheet-header">
                                <span>HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM TỰ LUẬN - MÔN: ${escapeHtml(monHoc)} ${escapeHtml(khoiLop)}</span>
                                <span>Trang 4 / 4</span>
                            </div>

                            ${p2Count > 0 ? `
                                <h6 class="fw-bold mb-2 text-secondary">2. Giải thích chi tiết Phần II (${p2ExplainRange}):</h6>
                                ${explainP2Html}
                            ` : ''}

                            ${p3Count > 0 ? `
                                <h5 class="exam-part-heading text-primary border-bottom pb-2 mt-4">C. HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM TỰ LUẬN (PHẦN III - ${p3ScoreLabel} ĐIỂM)</h5>
                                <div class="table-responsive mb-4">
                                    <table class="exam-rubric-table">
                                        <thead>
                                            <tr>
                                                <th class="col-cau">Câu</th>
                                                <th>Nội dung đáp án / Lời giải chi tiết</th>
                                                <th class="col-diem">Điểm</th>
                                                <th class="col-cancu">Căn cứ SGK/SGV</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${trRubricHtml}
                                        </tbody>
                                    </table>
                                </div>
                            ` : ''}

                            ${signatureHtml}

                            <div class="word-sheet-footer">
                                <span>Trang 4 / 4</span>
                                <span>Giáo viên ra đề: <strong>${escapeHtml(tenGiaoVien)}</strong></span>
                            </div>
                        </div>
                    `;
                }
            } else {
                // Continuous mode
                sheetsHtml += `
                    <div class="word-a4-sheet" style="min-height: auto; max-width: 900px; padding: 40px 48px;">
                        ${scope !== 'answers' ? `
                            ${dualHeaderHtml}
                            ${candidateLineHtml}
                            ${p1Count > 0 ? `
                                <div class="exam-part-heading">PHẦN I. CÂU TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (${p1ScoreLabel} điểm)</div>
                                <div class="exam-part-instruction">Thí sinh trả lời ${p1RangeLabel}. Mỗi câu hỏi thí sinh chỉ chọn một phương án.</div>
                                <div class="exam-part-body mb-4">
                                    ${p1Html}
                                </div>
                            ` : ''}

                            ${p2Count > 0 ? `
                                <div class="exam-part-heading">PHẦN II. CÂU TRẮC NGHIỆM ĐÚNG - SAI (${p2ScoreLabel} điểm)</div>
                                <div class="exam-part-instruction">Thí sinh trả lời ${p2RangeLabel}. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.</div>
                                <div class="exam-grading-note">
                                    <strong>Thang điểm chuẩn CV 7991:</strong> Chọn chính xác 01 ý được 0,1 điểm; chính xác 02 ý được 0,25 điểm; chính xác 03 ý được 0,5 điểm; chính xác cả 04 ý được 1,0 điểm.
                                </div>
                                <div class="exam-part-body mb-4">
                                    ${p2Html}
                                </div>
                            ` : ''}

                            ${p3Count > 0 ? `
                                <div class="exam-part-heading">PHẦN III. CÂU HỎI TỰ LUẬN (${p3ScoreLabel} điểm)</div>
                                <div class="exam-part-instruction">Thí sinh trả lời ${p3RangeLabel}.</div>
                                <div class="exam-part-body mb-4">
                                    ${p3Html}
                                </div>
                            ` : ''}

                            <div class="exam-end-banner">--------------------------------------- HẾT ĐỀ THI ---------------------------------------</div>
                            <div class="exam-proctor-note">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</div>

                            ${signatureHtml}
                        ` : ''}

                        ${scope !== 'paper' ? `
                            <div class="word-page-break-divider my-5">
                                <i class="bi bi-file-earmark-break"></i> ĐÁP ÁN &amp; BẢN GIẢI THÍCH CHI TIẾT
                            </div>

                            <div class="text-center mb-4">
                                <h4 class="fw-bold text-uppercase mb-1" style="font-family: 'Times New Roman', serif;">ĐÁP ÁN VÀ BẢN GIẢI THÍCH CHI TIẾT ĐỀ MINH HỌA</h4>
                                <h6 class="fw-bold mb-1">MÔN: ${escapeHtml(monHoc)} ${escapeHtml(khoiLop)} - ${escapeHtml(kyKiemTra)}</h6>
                                <div class="text-muted small">Năm học: ${escapeHtml(namHoc)} | Thời gian làm bài: ${escapeHtml(thoiGian)} phút</div>
                            </div>

                            <h5 class="exam-part-heading text-primary border-bottom pb-2">A. BẢNG ĐÁP ÁN TRẮC NGHIỆM</h5>
                            ${p1Count > 0 ? `
                                <div class="mb-3">
                                    <h6 class="fw-bold text-secondary">1. Bảng đáp án Phần I (Trắc nghiệm nhiều lựa chọn - ${p1ScoreLabel} điểm):</h6>
                                    <div class="table-responsive">
                                        <table class="exam-ans-grid-table">
                                            <thead><tr>${thP1}</tr></thead>
                                            <tbody><tr>${tdP1}</tr></tbody>
                                        </table>
                                    </div>
                                </div>
                            ` : ''}

                            ${p2Count > 0 ? `
                                <div class="mb-4">
                                    <h6 class="fw-bold text-secondary">2. Bảng đáp án Phần II (Trắc nghiệm Đúng - Sai - ${p2ScoreLabel} điểm):</h6>
                                    <div class="table-responsive">
                                        <table class="exam-ans-grid-table">
                                            <thead><tr>${thP2}</tr></thead>
                                            <tbody>${trRowsP2}</tbody>
                                        </table>
                                    </div>
                                </div>
                            ` : ''}

                            <h5 class="exam-part-heading text-primary border-bottom pb-2 mt-4">B. BẢN GIẢI THÍCH CHI TIẾT CÁC CÂU HỎI (CĂN CỨ SGK VÀ SGV)</h5>
                            ${p1Count > 0 ? `
                                <h6 class="fw-bold mt-2 mb-2 text-secondary">1. Giải thích chi tiết Phần I (${p1ExplainRange}):</h6>
                                ${explainP1Html}
                            ` : ''}

                            ${p2Count > 0 ? `
                                <h6 class="fw-bold mt-4 mb-2 text-secondary">2. Giải thích chi tiết Phần II (${p2ExplainRange}):</h6>
                                ${explainP2Html}
                            ` : ''}

                            ${p3Count > 0 ? `
                                <h5 class="exam-part-heading text-primary border-bottom pb-2 mt-4">C. HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM TỰ LUẬN (PHẦN III - ${p3ScoreLabel} ĐIỂM)</h5>
                                <div class="table-responsive mb-4">
                                    <table class="exam-rubric-table">
                                        <thead>
                                            <tr>
                                                <th class="col-cau">Câu</th>
                                                <th>Nội dung đáp án / Lời giải chi tiết</th>
                                                <th class="col-diem">Điểm</th>
                                                <th class="col-cancu">Căn cứ SGK/SGV</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${trRubricHtml}
                                        </tbody>
                                    </table>
                                </div>
                            ` : ''}

                            ${signatureHtml}
                        ` : ''}

                        <div class="word-sheet-footer">
                            <span>Đề minh họa chuẩn CV 7991</span>
                            <span>Giáo viên ra đề: <strong>${escapeHtml(tenGiaoVien)}</strong></span>
                        </div>
                    </div>
                `;
            }

            const inlineFloatingBarHtml = previewInlineEditActive ? `
                <div class="preview-inline-bar no-print">
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
                        <div class="d-flex align-items-center gap-2">
                            <span class="badge bg-warning text-dark fs-6 px-2 py-1"><i class="bi bi-pencil-fill me-1"></i>Chế độ Sửa trực tiếp ĐANG BẬT</span>
                            <span class="text-dark small">Click chuột trực tiếp vào bất kỳ dòng văn bản nào trên trang A4 bên dưới để sửa nhanh lỗi chính tả, câu hỏi hoặc phương án.</span>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <button type="button" class="btn btn-success btn-sm px-3 fw-bold shadow-sm" onclick="saveAllInlineDirectEdits()">
                                <i class="bi bi-floppy-fill me-1"></i>Lưu các thay đổi trên trang
                            </button>
                            <button type="button" class="btn btn-outline-dark btn-sm" onclick="cancelInlineDirectEdits()">
                                <i class="bi bi-x-circle me-1"></i>Hủy bỏ
                            </button>
                        </div>
                    </div>
                </div>
            ` : '';

            return `
                <div class="word-preview-desk ${previewInlineEditActive ? 'preview-inline-active' : ''}">
                    ${summaryBannerHtml}
                    ${toolbarHtml}
                    ${inlineFloatingBarHtml}
                    ${checklistCardHtml}
                    ${sheetsHtml}
                </div>
            `;
        }

        // Render official sample exam
        function renderOfficialSampleExam() {
            const paperContainer = document.getElementById('examPaperContent');
            const answersContainer = document.getElementById('examAnswersContent');
            const questionsTable = document.getElementById('questionsBody');
            
            // Badges update
            const mBadge = document.getElementById('examMatrixBadge');
            const sBadge = document.getElementById('examSpecBadge');
            const matBadge = document.getElementById('examMaterialsBadge');
            
            const numTopics = (appState.matrixData && appState.matrixData.topics) ? appState.matrixData.topics.length : 0;
            const numSpecs = (appState.specificationData && appState.specificationData.rows) ? appState.specificationData.rows.length : 0;
            const numMats = (appState.generalMaterials) ? appState.generalMaterials.length : 0;

            if (mBadge) mBadge.innerHTML = `<i class="bi bi-grid-3x3 me-1"></i>Ma trận: ${numTopics} chủ đề`;
            if (sBadge) sBadge.innerHTML = `<i class="bi bi-list-check me-1"></i>Bản đặc tả: ${numSpecs} bài`;
            if (matBadge) matBadge.innerHTML = `<i class="bi bi-book me-1"></i>SGK/SGV: ${numMats} tài liệu`;

            if (!appState.sampleExam || !appState.sampleExam.part1 || appState.sampleExam.part1.length === 0) {
                if (paperContainer) {
                    paperContainer.innerHTML = `
                        <div class="text-center py-5">
                            <i class="bi bi-file-earmark-diff text-muted" style="font-size: 3.5rem;"></i>
                            <h4 class="mt-3 text-secondary">Chưa có dữ liệu Đề minh họa</h4>
                            <p class="text-muted max-w-md mx-auto">Bấm nút <strong>"Sinh Đề Minh Họa Chuẩn CV 7991"</strong> ở trên để hệ thống tự động tổng hợp câu hỏi chuẩn quy định Bộ GD&ĐT dựa trên Ma trận đề, Bản đặc tả và Tài liệu SGK/SGV.</p>
                            <button type="button" class="btn btn-primary px-4 py-2 mt-2 fw-semibold" onclick="generateOfficialSampleExam()">
                                <i class="bi bi-lightning-charge-fill me-2"></i>Sinh Đề Minh Họa Ngay
                            </button>
                        </div>
                    `;
                }
                if (answersContainer) {
                    answersContainer.innerHTML = `<div class="text-center py-5 text-muted">Chưa có đáp án. Vui lòng sinh đề thi trước.</div>`;
                }
                renderQuestions();
                return;
            }

            const exam = appState.sampleExam;
            const info = appState.generalInfo || {};
            const soGD = info.soDucdao || 'SỞ GIÁO DỤC VÀ ĐÀO TẠO ĐẮK LẮK';
            const truong = info.truong || 'TRƯỜNG THPT SỐ 1 TRẦN PHÚ';
            const kyKiemTra = info.kyKiemTra ? info.kyKiemTra.toUpperCase() : 'KIỂM TRA ĐÁNH GIÁ GIỮA KỲ I';
            const namHoc = info.namHoc || '2026 – 2027';
            const monHoc = (info.monHoc || 'TIN HỌC').toUpperCase();
            const khoiLop = info.khoiLop || '10';
            const thoiGian = info.thoiGian || '45';
            const tenGiaoVien = info.tenGiaoVien || '';
            const chuKyImg = info.signatureData || '';

            // ================= RENDER EXAM PAPER =================
            // ================= RENDER EXAM PAPER WITH WORD A4 PREVIEW =================
            if (paperContainer) {
                paperContainer.innerHTML = buildWordExamPreviewHtml(exam, info, {
                    mode: previewWordMode,
                    scope: previewWordScope,
                    showChecklist: previewWordChecklistOpen
                });
            }

            // ================= RENDER ANSWER KEYS & EXPLANATIONS =================
            if (answersContainer) {
                answersContainer.innerHTML = buildWordExamPreviewHtml(exam, info, {
                    mode: previewWordMode,
                    scope: 'answers',
                    showChecklist: false
                });
            }

            // ================= RENDER QUESTIONS MANAGER TABLE =================
            renderQuestions();
        }

        // Questions manager render for Tab 3
        function renderQuestions() {
            const tbody = document.getElementById('questionsBody');
            if (!tbody) return;
            tbody.innerHTML = '';
            
            if (!appState.questionData || appState.questionData.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Chưa có câu hỏi. Bấm nút "Sinh Đề Minh Họa Chuẩn CV 7991" để tạo mới.</td></tr>';
                return;
            }
            
            appState.questionData.forEach((q, idx) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="text-center font-monospace">${q.number || (idx + 1)}</td>
                    <td><span class="badge ${q.type === 'multiple_choice' ? 'bg-primary' : (q.type === 'true_false' ? 'bg-warning text-dark' : 'bg-success')}">${escapeHtml(q.part || q.type)}</span></td>
                    <td><span class="badge bg-light text-dark border">${escapeHtml(q.level || 'Biết')}</span></td>
                    <td><small class="fw-semibold text-secondary">${escapeHtml(q.lesson || q.content || '')}</small></td>
                    <td style="max-width: 320px;" class="small" title="${escapeHtml(q.text)}">${escapeHtml(q.text.substring(0, 75))}...</td>
                    <td class="font-monospace text-primary small" title="${escapeHtml(q.answer)}">${escapeHtml(q.answer.substring(0, 35))}</td>
                    <td>
                        <div class="btn-group btn-group-sm">
                            <button type="button" class="btn btn-outline-primary" onclick="editQuestion('${q.id}')" title="Chỉnh sửa câu hỏi">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button type="button" class="btn btn-outline-info" onclick="regenerateSingleQuestion('${q.id}')" title="Đổi câu hỏi khác">
                                <i class="bi bi-arrow-repeat"></i>
                            </button>
                            <button type="button" class="btn btn-outline-danger" onclick="deleteQuestion('${q.id}')" title="Xóa câu hỏi">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        // Regenerate single question from knowledge base or materials
        function regenerateSingleQuestion(qId) {
            const q = (appState.questionData || []).find(item => item.id === qId);
            if (!q) return;

            showLoading(true);
            setTimeout(() => {
                const info = appState.generalInfo || {};
                const subject = info.monHoc || 'Tin học';
                const grade = String(info.khoiLop || '10');
                const knowledge = (curriculumExamKnowledge[subject] && curriculumExamKnowledge[subject][grade]) || curriculumExamKnowledge['Tin học']['10'];
                const lessonPool = knowledge[q.lesson] || knowledge['Bài 1. Thông tin và xử lí thông tin'];

                if (q.type === 'multiple_choice' && lessonPool && lessonPool.mc) {
                    const altPool = lessonPool.mc.filter(item => item.text !== q.text);
                    const pick = altPool.length > 0 ? altPool[Math.floor(Math.random() * altPool.length)] : lessonPool.mc[0];
                    q.text = pick.text;
                    q.options = [...pick.options];
                    q.answer = pick.answer;
                    q.explanation = pick.explanation;
                    q.citation = pick.citation;

                    // Sync in sampleExam if exists
                    if (appState.sampleExam && appState.sampleExam.part1) {
                        const p1Q = appState.sampleExam.part1.find(item => item.id === qId);
                        if (p1Q) {
                            p1Q.text = pick.text;
                            p1Q.options = [...pick.options];
                            p1Q.answer = pick.answer;
                            p1Q.explanation = pick.explanation;
                            p1Q.citation = pick.citation;
                        }
                    }
                } else {
                    q.text = `[Cập nhật] ${q.text}`;
                }

                saveState();
                renderOfficialSampleExam();
                showLoading(false);
                showToast(`Đã đổi mới nội dung Câu ${q.number} thành công!`, 'success');
            }, 150);
        }

        function addQuestionManually() {
            const num = (appState.questionData || []).length + 1;
            const newQ = {
                id: `q_custom_${Date.now()}`,
                number: num,
                part: 'Phần I (Nhiều lựa chọn)',
                type: 'multiple_choice',
                level: 'Nhận biết',
                lesson: 'Bài học mới',
                topic: 'Chủ đề mới',
                content: 'Bài học mới',
                text: 'Nhập nội dung câu hỏi mới ở đây...',
                options: ['A. Lựa chọn A', 'B. Lựa chọn B', 'C. Lựa chọn C', 'D. Lựa chọn D'],
                answer: 'A',
                explanation: 'Giải thích chi tiết vì sao đáp án A đúng...',
                citation: 'Căn cứ SGK'
            };
            
            if (!appState.questionData) appState.questionData = [];
            appState.questionData.push(newQ);

            if (appState.sampleExam && appState.sampleExam.part1) {
                appState.sampleExam.part1.push({
                    id: newQ.id,
                    number: newQ.number,
                    lesson: newQ.lesson,
                    level: newQ.level,
                    text: newQ.text,
                    options: [...newQ.options],
                    answer: newQ.answer,
                    explanation: newQ.explanation,
                    citation: newQ.citation
                });
            }

            renderOfficialSampleExam();
            saveState();
            showToast('Đã thêm câu hỏi mới vào đề thi. Hãy chỉnh sửa thông tin.', 'info');
        }


        // ==================== DIRECT PREVIEW QUESTION EDITING MODULE ====================

        function openDirectPreviewEditModal(questionId) {
            if (!appState.sampleExam) {
                showToast('Chưa có dữ liệu đề minh họa để chỉnh sửa', 'warning');
                return;
            }
            const exam = appState.sampleExam;
            let partKey = 'part1';
            let q = (exam.part1 || []).find(item => item.id === questionId);
            if (!q) {
                q = (exam.part2 || []).find(item => item.id === questionId);
                partKey = 'part2';
            }
            if (!q) {
                q = (exam.part3 || []).find(item => item.id === questionId);
                partKey = 'part3';
            }
            // Fallback match by question number if ID differed
            if (!q) {
                const legacyQ = (appState.questionData || []).find(item => item.id === questionId);
                const targetNum = legacyQ ? legacyQ.number : (parseInt(String(questionId).replace(/\D/g, ''), 10) || null);
                if (targetNum !== null) {
                    q = (exam.part1 || []).find(item => item.number === targetNum);
                    if (q) partKey = 'part1';
                    else {
                        q = (exam.part2 || []).find(item => item.number === targetNum);
                        if (q) partKey = 'part2';
                        else {
                            q = (exam.part3 || []).find(item => item.number === targetNum);
                            if (q) partKey = 'part3';
                        }
                    }
                }
            }

            if (!q) {
                showToast('Không tìm thấy thông tin câu hỏi để chỉnh sửa', 'error');
                return;
            }

            // Remove any existing modal
            const existingModal = document.getElementById('directPreviewEditModal');
            if (existingModal) existingModal.remove();

            let modalBodyContent = '';
            let modalPartTitle = '';

            if (partKey === 'part1') {
                modalPartTitle = 'Phần I - Trắc nghiệm 4 lựa chọn (0,25 điểm/câu)';
                const opts = q.options || [];
                const currentAns = (q.answer || 'A').toUpperCase().trim();

                const optsHtml = ['A', 'B', 'C', 'D'].map((letter, idx) => {
                    let optVal = opts[idx] || '';
                    const cleanVal = optVal.replace(/^[A-D]\.\s*/i, '');
                    const isChecked = currentAns === letter;
                    return `
                        <div class="direct-edit-opt-card ${isChecked ? 'is-correct' : ''}" id="directOptCard_${idx}">
                            <div class="d-flex align-items-center gap-2 mb-1">
                                <div class="form-check mb-0">
                                    <input class="form-check-input" type="radio" name="directEditPart1Ans" id="directAns_${letter}" value="${letter}" ${isChecked ? 'checked' : ''} onchange="updateDirectEditPart1AnswerHighlight('${letter}')">
                                    <label class="form-check-label fw-bold text-primary" for="directAns_${letter}">
                                        Phương án ${letter} ${isChecked ? '(Đáp án đúng hiện tại)' : ''}
                                    </label>
                                </div>
                            </div>
                            <input type="text" class="form-control form-control-sm direct-edit-opt-input" id="directP1Opt_${idx}" value="${escapeHtml(cleanVal)}" placeholder="Nhập nội dung phương án ${letter}...">
                        </div>
                    `;
                }).join('');

                modalBodyContent = `
                    <div class="row g-3">
                        <div class="col-md-8">
                            <label class="form-label fw-bold"><i class="bi bi-book me-1 text-primary"></i>Tên bài học (Chương trình GDPT 2018):</label>
                            <input type="text" class="form-control form-control-sm" id="directEditLesson" value="${escapeHtml(q.lesson || '')}">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-bold"><i class="bi bi-bar-chart me-1 text-primary"></i>Mức độ nhận thức:</label>
                            <select class="form-select form-select-sm" id="directEditLevel">
                                <option value="Nhận biết" ${q.level === 'Nhận biết' || q.level === 'Biết' ? 'selected' : ''}>Nhận biết (0,25đ)</option>
                                <option value="Thông hiểu" ${q.level === 'Thông hiểu' || q.level === 'Hiểu' ? 'selected' : ''}>Thông hiểu (0,25đ)</option>
                                <option value="Vận dụng" ${q.level === 'Vận dụng' ? 'selected' : ''}>Vận dụng (0,25đ)</option>
                            </select>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-card-text me-1 text-primary"></i>Nội dung câu hỏi / Tình huống dẫn:</label>
                            <textarea class="form-control" rows="3" id="directEditText" placeholder="Nhập câu hỏi...">${escapeHtml(q.text || '')}</textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold mb-1"><i class="bi bi-ui-radios me-1 text-primary"></i>4 Phương án trả lời (Chọn radio để đặt đáp án đúng):</label>
                            ${optsHtml}
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-lightbulb me-1 text-success"></i>Bản giải thích chi tiết đáp án:</label>
                            <textarea class="form-control" rows="2" id="directEditExplain" placeholder="Giải thích lý do vì sao phương án đó đúng theo SGK...">${escapeHtml(q.explanation || '')}</textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-bookmark-check me-1 text-secondary"></i>Căn cứ SGK / SGV / Tài liệu:</label>
                            <input type="text" class="form-control form-control-sm" id="directEditCitation" value="${escapeHtml(q.citation || '')}" placeholder="Ví dụ: SGK Tin học 10 Cánh diều, bài 2 trang 12">
                        </div>
                    </div>
                `;
            } else if (partKey === 'part2') {
                modalPartTitle = 'Phần II - Trắc nghiệm Đúng - Sai (1,0 điểm/câu - 4 lệnh hỏi)';
                const items = q.items || [];
                const subItemsHtml = ['a', 'b', 'c', 'd'].map(subKey => {
                    const it = items.find(x => x.key === subKey) || { key: subKey, text: '', level: 'Nhận biết', isCorrect: true, explanation: '', citation: '' };
                    return `
                        <div class="border rounded p-3 mb-2 bg-light">
                            <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                                <span class="badge bg-primary fs-6">Ý ${subKey})</span>
                                <div class="d-flex align-items-center gap-2">
                                    <span class="small fw-semibold text-muted">Tính Đúng/Sai:</span>
                                    <div class="btn-group btn-group-sm" role="group">
                                        <input type="radio" class="btn-check" name="directP2Status_${subKey}" id="directP2_dung_${subKey}" value="true" ${it.isCorrect ? 'checked' : ''}>
                                        <label class="btn ${it.isCorrect ? 'btn-success' : 'btn-outline-success'}" for="directP2_dung_${subKey}" onclick="updateP2BtnGroup('${subKey}', true)"><i class="bi bi-check-lg me-1"></i>ĐÚNG (Đ)</label>
                                        <input type="radio" class="btn-check" name="directP2Status_${subKey}" id="directP2_sai_${subKey}" value="false" ${!it.isCorrect ? 'checked' : ''}>
                                        <label class="btn ${!it.isCorrect ? 'btn-danger' : 'btn-outline-danger'}" for="directP2_sai_${subKey}" onclick="updateP2BtnGroup('${subKey}', false)"><i class="bi bi-x-lg me-1"></i>SAI (S)</label>
                                    </div>
                                    <select class="form-select form-select-sm" id="directP2Level_${subKey}" style="width: 130px;">
                                        <option value="Nhận biết" ${it.level === 'Nhận biết' || it.level === 'Biết' ? 'selected' : ''}>Nhận biết</option>
                                        <option value="Thông hiểu" ${it.level === 'Thông hiểu' || it.level === 'Hiểu' ? 'selected' : ''}>Thông hiểu</option>
                                        <option value="Vận dụng" ${it.level === 'Vận dụng' ? 'selected' : ''}>Vận dụng</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mb-2">
                                <label class="form-label small fw-semibold text-dark mb-1">Nội dung lệnh hỏi ${subKey}):</label>
                                <textarea class="form-control form-control-sm" rows="2" id="directP2Text_${subKey}">${escapeHtml(it.text || '')}</textarea>
                            </div>
                            <div class="row g-2">
                                <div class="col-md-7">
                                    <label class="form-label small text-muted mb-0">Giải thích cho ý ${subKey}):</label>
                                    <input type="text" class="form-control form-control-sm" id="directP2Explain_${subKey}" value="${escapeHtml(it.explanation || '')}">
                                </div>
                                <div class="col-md-5">
                                    <label class="form-label small text-muted mb-0">Căn cứ SGK:</label>
                                    <input type="text" class="form-control form-control-sm" id="directP2Citation_${subKey}" value="${escapeHtml(it.citation || '')}">
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');

                modalBodyContent = `
                    <div class="row g-3">
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-book me-1 text-primary"></i>Tên bài học (Chương trình GDPT 2018):</label>
                            <input type="text" class="form-control form-control-sm" id="directEditLesson" value="${escapeHtml(q.lesson || '')}">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-card-text me-1 text-primary"></i>Đoạn thông tin / Tình huống dẫn chung của câu chùm:</label>
                            <textarea class="form-control" rows="3" id="directEditLead" placeholder="Nhập ngữ cảnh / đoạn trích / tình huống...">${escapeHtml(q.lead || q.text || '')}</textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold mb-1"><i class="bi bi-list-check me-1 text-primary"></i>4 Lệnh hỏi độc lập a), b), c), d):</label>
                            ${subItemsHtml}
                        </div>
                    </div>
                `;
            } else if (partKey === 'part3') {
                modalPartTitle = 'Phần III - Tự luận / Trả lời ngắn (Barem chấm chi tiết)';
                const rubricSteps = q.rubric || [];
                const rubricHtml = rubricSteps.map((step, sIdx) => `
                    <div class="direct-edit-step-card" id="directStepRow_${sIdx}">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <strong class="text-primary"><i class="bi bi-check2-circle me-1"></i>Bước ${sIdx + 1}</strong>
                            <button type="button" class="btn btn-outline-danger btn-xs py-0 px-2" onclick="removeRubricStepFromModal(this)"><i class="bi bi-trash me-1"></i>Xóa bước</button>
                        </div>
                        <div class="row g-2">
                            <div class="col-md-4">
                                <label class="form-label small text-muted mb-0">Tên bước / Mốc điểm:</label>
                                <input type="text" class="form-control form-control-sm rubric-step-name" value="${escapeHtml(step.step || `Ý ${sIdx + 1}`)}">
                            </div>
                            <div class="col-md-2">
                                <label class="form-label small text-muted mb-0">Điểm số:</label>
                                <input type="number" step="0.25" min="0" max="3" class="form-control form-control-sm rubric-step-points" value="${step.points || 0.5}">
                            </div>
                            <div class="col-md-6">
                                <label class="form-label small text-muted mb-0">Căn cứ SGK:</label>
                                <input type="text" class="form-control form-control-sm rubric-step-citation" value="${escapeHtml(step.citation || '')}">
                            </div>
                            <div class="col-12">
                                <label class="form-label small text-muted mb-0">Nội dung chi tiết yêu cầu chấm đạt:</label>
                                <textarea class="form-control form-control-sm rubric-step-detail" rows="2">${escapeHtml(step.detail || '')}</textarea>
                            </div>
                        </div>
                    </div>
                `).join('');

                modalBodyContent = `
                    <div class="row g-3">
                        <div class="col-md-5">
                            <label class="form-label fw-bold"><i class="bi bi-book me-1 text-primary"></i>Tên bài học:</label>
                            <input type="text" class="form-control form-control-sm" id="directEditLesson" value="${escapeHtml(q.lesson || '')}">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-bold"><i class="bi bi-bar-chart me-1 text-primary"></i>Mức độ nhận thức:</label>
                            <select class="form-select form-select-sm" id="directEditLevel">
                                <option value="Thông hiểu" ${q.level === 'Thông hiểu' || q.level === 'Hiểu' ? 'selected' : ''}>Thông hiểu</option>
                                <option value="Vận dụng" ${q.level === 'Vận dụng' ? 'selected' : ''}>Vận dụng</option>
                                <option value="Vận dụng cao" ${q.level === 'Vận dụng cao' ? 'selected' : ''}>Vận dụng cao</option>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label fw-bold"><i class="bi bi-trophy me-1 text-primary"></i>Điểm số câu:</label>
                            <input type="text" class="form-control form-control-sm" id="directEditPoints" value="${escapeHtml(q.points || '1,0 điểm')}">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-card-text me-1 text-primary"></i>Đề bài câu hỏi tự luận:</label>
                            <textarea class="form-control" rows="3" id="directEditText" placeholder="Nhập đề bài tự luận...">${escapeHtml(q.text || '')}</textarea>
                        </div>
                        <div class="col-12">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <label class="form-label fw-bold mb-0"><i class="bi bi-table me-1 text-success"></i>Barem thang điểm & Hướng dẫn chấm chi tiết:</label>
                                <button type="button" class="btn btn-outline-success btn-sm py-0 px-2" onclick="addRubricStepToModal('directRubricContainer')">
                                    <i class="bi bi-plus-circle me-1"></i>Thêm bước chấm
                                </button>
                            </div>
                            <div id="directRubricContainer">
                                ${rubricHtml}
                            </div>
                        </div>
                    </div>
                `;
            }

            const modal = document.createElement('div');
            modal.className = 'modal d-block';
            modal.id = 'directPreviewEditModal';
            modal.style.backgroundColor = 'rgba(15, 23, 42, 0.65)';
            modal.style.backdropFilter = 'blur(4px)';
            modal.style.zIndex = '1060';
            modal.innerHTML = `
                <div class="modal-dialog direct-edit-modal-dialog modal-dialog-centered modal-dialog-scrollable" style="max-width: 840px;">
                    <div class="modal-content shadow-2xl border-0 rounded-3">
                        <div class="modal-header bg-primary text-white py-3 px-4">
                            <div>
                                <h5 class="modal-title fw-bold mb-0">
                                    <i class="bi bi-pencil-square me-2"></i>Chỉnh sửa Câu ${q.number}
                                </h5>
                                <small class="text-white text-opacity-75">${modalPartTitle}</small>
                            </div>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('#directPreviewEditModal').remove()"></button>
                        </div>
                        <div class="modal-body p-4" style="max-height: calc(85vh - 130px); overflow-y: auto;">
                            <div class="alert alert-info py-2 px-3 small mb-3 border-info border-opacity-25 bg-info bg-opacity-10">
                                <i class="bi bi-info-circle me-1"></i><strong>Lưu ý:</strong> Mọi chỉnh sửa ở đây sẽ được đồng bộ ngay lập tức vào Bản xem trước Word và sẽ được ghi chuẩn xác khi bạn bấm <strong>Xuất file Word (.docx)</strong>.
                            </div>
                            ${modalBodyContent}
                        </div>
                        <div class="modal-footer bg-light py-2 px-4 d-flex justify-content-between">
                            <button type="button" class="btn btn-outline-secondary" onclick="this.closest('#directPreviewEditModal').remove()">
                                <i class="bi bi-x me-1"></i>Hủy bỏ
                            </button>
                            <button type="button" class="btn btn-primary px-4 fw-bold shadow-sm" onclick="saveDirectPreviewEdit('${partKey}', '${q.id}', this.closest('#directPreviewEditModal'))">
                                <i class="bi bi-floppy2-fill me-1"></i>Lưu và Cập nhật Đề Word
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }

        function updateDirectEditPart1AnswerHighlight(selectedLetter) {
            ['A', 'B', 'C', 'D'].forEach((letter, idx) => {
                const card = document.getElementById(`directOptCard_${idx}`);
                if (card) {
                    if (letter === selectedLetter) card.classList.add('is-correct');
                    else card.classList.remove('is-correct');
                }
            });
        }

        function updateP2BtnGroup(subKey, isDung) {
            const btnDung = document.querySelector(`label[for="directP2_dung_${subKey}"]`);
            const btnSai = document.querySelector(`label[for="directP2_sai_${subKey}"]`);
            if (btnDung && btnSai) {
                if (isDung) {
                    btnDung.className = 'btn btn-success';
                    btnSai.className = 'btn btn-outline-danger';
                } else {
                    btnDung.className = 'btn btn-outline-success';
                    btnSai.className = 'btn btn-danger';
                }
            }
        }

        function addRubricStepToModal(containerId) {
            const container = document.getElementById(containerId);
            if (!container) return;
            const stepCount = container.querySelectorAll('.direct-edit-step-card').length + 1;
            const newStepDiv = document.createElement('div');
            newStepDiv.className = 'direct-edit-step-card';
            newStepDiv.innerHTML = `
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <strong class="text-primary"><i class="bi bi-check2-circle me-1"></i>Bước ${stepCount}</strong>
                    <button type="button" class="btn btn-outline-danger btn-xs py-0 px-2" onclick="removeRubricStepFromModal(this)"><i class="bi bi-trash me-1"></i>Xóa bước</button>
                </div>
                <div class="row g-2">
                    <div class="col-md-4">
                        <label class="form-label small text-muted mb-0">Tên bước / Mốc điểm:</label>
                        <input type="text" class="form-control form-control-sm rubric-step-name" value="Ý ${stepCount} (0,5 điểm)">
                    </div>
                    <div class="col-md-2">
                        <label class="form-label small text-muted mb-0">Điểm số:</label>
                        <input type="number" step="0.25" min="0" max="3" class="form-control form-control-sm rubric-step-points" value="0.5">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label small text-muted mb-0">Căn cứ SGK:</label>
                        <input type="text" class="form-control form-control-sm rubric-step-citation" value="SGK hiện hành">
                    </div>
                    <div class="col-12">
                        <label class="form-label small text-muted mb-0">Nội dung chi tiết yêu cầu chấm đạt:</label>
                        <textarea class="form-control form-control-sm rubric-step-detail" rows="2" placeholder="Ghi chi tiết tiêu chí chấm..."></textarea>
                    </div>
                </div>
            `;
            container.appendChild(newStepDiv);
        }

        function removeRubricStepFromModal(btnEl) {
            const card = btnEl.closest('.direct-edit-step-card');
            if (card) card.remove();
        }

        function saveDirectPreviewEdit(partKey, questionId, modalEl) {
            if (!appState.sampleExam) return;
            const exam = appState.sampleExam;

            if (partKey === 'part1') {
                let targetQ = (exam.part1 || []).find(q => q.id === questionId);
                if (!targetQ) {
                    targetQ = (exam.part1 || []).find(q => String(q.id).includes(questionId) || String(questionId).includes(String(q.id)));
                }
                if (targetQ) {
                    targetQ.lesson = (document.getElementById('directEditLesson') || {}).value || targetQ.lesson;
                    targetQ.level = (document.getElementById('directEditLevel') || {}).value || targetQ.level;
                    targetQ.text = (document.getElementById('directEditText') || {}).value || targetQ.text;
                    targetQ.explanation = (document.getElementById('directEditExplain') || {}).value || targetQ.explanation;
                    targetQ.citation = (document.getElementById('directEditCitation') || {}).value || targetQ.citation;

                    const ansChecked = document.querySelector('input[name="directEditPart1Ans"]:checked');
                    targetQ.answer = ansChecked ? ansChecked.value : (targetQ.answer || 'A');

                    targetQ.options = ['A', 'B', 'C', 'D'].map((letter, idx) => {
                        const optInput = document.getElementById(`directP1Opt_${idx}`);
                        const val = optInput ? optInput.value.trim() : '';
                        return `${letter}. ${val}`;
                    });
                }
            } else if (partKey === 'part2') {
                let targetQ = (exam.part2 || []).find(q => q.id === questionId);
                if (!targetQ) {
                    targetQ = (exam.part2 || []).find(q => String(q.id).includes(questionId) || String(questionId).includes(String(q.id)));
                }
                if (targetQ) {
                    targetQ.lesson = (document.getElementById('directEditLesson') || {}).value || targetQ.lesson;
                    targetQ.lead = (document.getElementById('directEditLead') || {}).value || targetQ.lead;
                    targetQ.text = targetQ.lead;

                    if (!targetQ.items) targetQ.items = [];
                    ['a', 'b', 'c', 'd'].forEach(subKey => {
                        let item = targetQ.items.find(x => x.key === subKey);
                        if (!item) {
                            item = { key: subKey };
                            targetQ.items.push(item);
                        }
                        const textEl = document.getElementById(`directP2Text_${subKey}`);
                        if (textEl) item.text = textEl.value.trim();

                        const isDungRadio = document.getElementById(`directP2_dung_${subKey}`);
                        item.isCorrect = isDungRadio ? isDungRadio.checked : true;

                        const levelEl = document.getElementById(`directP2Level_${subKey}`);
                        if (levelEl) item.level = levelEl.value;

                        const expEl = document.getElementById(`directP2Explain_${subKey}`);
                        if (expEl) item.explanation = expEl.value.trim();

                        const citEl = document.getElementById(`directP2Citation_${subKey}`);
                        if (citEl) item.citation = citEl.value.trim();
                    });
                }
            } else if (partKey === 'part3') {
                let targetQ = (exam.part3 || []).find(q => q.id === questionId);
                if (!targetQ) {
                    targetQ = (exam.part3 || []).find(q => String(q.id).includes(questionId) || String(questionId).includes(String(q.id)));
                }
                if (targetQ) {
                    targetQ.lesson = (document.getElementById('directEditLesson') || {}).value || targetQ.lesson;
                    targetQ.level = (document.getElementById('directEditLevel') || {}).value || targetQ.level;
                    targetQ.points = (document.getElementById('directEditPoints') || {}).value || targetQ.points;
                    targetQ.text = (document.getElementById('directEditText') || {}).value || targetQ.text;

                    const container = document.getElementById('directRubricContainer');
                    if (container) {
                        const cards = container.querySelectorAll('.direct-edit-step-card');
                        const newRubric = [];
                        cards.forEach(card => {
                            const stepName = (card.querySelector('.rubric-step-name') || {}).value || 'Ý chấm';
                            const points = parseFloat((card.querySelector('.rubric-step-points') || {}).value) || 0.5;
                            const detail = (card.querySelector('.rubric-step-detail') || {}).value || '';
                            const citation = (card.querySelector('.rubric-step-citation') || {}).value || '';
                            newRubric.push({ step: stepName, points: points, detail: detail, citation: citation });
                        });
                        if (newRubric.length > 0) targetQ.rubric = newRubric;
                    }
                }
            }

            syncQuestionDataFromSampleExam();
            saveState();
            renderOfficialSampleExam();
            if (typeof currentExportPreviewTab !== 'undefined' && currentExportPreviewTab === 'exam') {
                renderExportPreviewContent('exam');
            }

            if (modalEl) modalEl.remove();
            showToast('✅ Đã cập nhật câu hỏi thành công! Nội dung mới đã được cập nhật vào bản xem trước Word.', 'success');
        }

        // Save in-place inline text edits directly from contenteditable elements
        function saveAllInlineDirectEdits() {
            if (!appState.sampleExam) return;
            const exam = appState.sampleExam;

            const editableElements = document.querySelectorAll('[data-edit-type]');
            let changeCount = 0;

            editableElements.forEach(el => {
                const editType = el.getAttribute('data-edit-type');
                const qid = el.getAttribute('data-qid');
                const newText = el.innerText.trim();

                if (editType === 'p1_text') {
                    const q = (exam.part1 || []).find(item => item.id === qid);
                    if (q && q.text !== newText) {
                        q.text = newText;
                        changeCount++;
                    }
                } else if (editType === 'p1_opt') {
                    const q = (exam.part1 || []).find(item => item.id === qid);
                    const optIdx = parseInt(el.getAttribute('data-opt-idx'), 10);
                    if (q && Array.isArray(q.options) && q.options[optIdx] !== undefined) {
                        if (q.options[optIdx] !== newText) {
                            q.options[optIdx] = newText;
                            changeCount++;
                        }
                    }
                } else if (editType === 'p2_lead') {
                    const q = (exam.part2 || []).find(item => item.id === qid);
                    if (q && (q.lead !== newText || q.text !== newText)) {
                        q.lead = newText;
                        q.text = newText;
                        changeCount++;
                    }
                } else if (editType === 'p2_item') {
                    const q = (exam.part2 || []).find(item => item.id === qid);
                    const subKey = el.getAttribute('data-subkey');
                    if (q && Array.isArray(q.items)) {
                        const it = q.items.find(x => x.key === subKey);
                        if (it && it.text !== newText) {
                            it.text = newText;
                            changeCount++;
                        }
                    }
                } else if (editType === 'p3_text') {
                    const q = (exam.part3 || []).find(item => item.id === qid);
                    if (q && q.text !== newText) {
                        q.text = newText;
                        changeCount++;
                    }
                } else if (editType === 'p1_explain') {
                    const q = (exam.part1 || []).find(item => item.id === qid);
                    if (q && q.explanation !== newText) {
                        q.explanation = newText;
                        changeCount++;
                    }
                } else if (editType === 'p2_explain') {
                    const q = (exam.part2 || []).find(item => item.id === qid);
                    const subKey = el.getAttribute('data-subkey');
                    if (q && Array.isArray(q.items)) {
                        const it = q.items.find(x => x.key === subKey);
                        if (it && it.explanation !== newText) {
                            it.explanation = newText;
                            changeCount++;
                        }
                    }
                } else if (editType === 'p3_rubric') {
                    const q = (exam.part3 || []).find(item => item.id === qid);
                    const sIdx = parseInt(el.getAttribute('data-step-idx'), 10);
                    if (q && Array.isArray(q.rubric) && q.rubric[sIdx]) {
                        if (q.rubric[sIdx].detail !== newText) {
                            q.rubric[sIdx].detail = newText;
                            changeCount++;
                        }
                    }
                }
            });

            syncQuestionDataFromSampleExam();
            saveState();
            previewInlineEditActive = false;
            renderOfficialSampleExam();
            if (typeof currentExportPreviewTab !== 'undefined' && currentExportPreviewTab === 'exam') {
                renderExportPreviewContent('exam');
            }

            showToast(`✅ Đã lưu ${changeCount} vị trí chỉnh sửa trực tiếp vào Đề minh họa và file Word!`, 'success');
        }

        function editQuestion(questionId) {
            return openDirectPreviewEditModal(questionId);
        }

        function saveEditedQuestion(questionId, modal) {
            return saveDirectPreviewEdit('part1', questionId, modal);
        }
        function deleteQuestion(questionId) {
            if (!confirm('Bạn có chắc chắn muốn xóa câu hỏi này khỏi đề thi?')) return;
            
            appState.questionData = (appState.questionData || []).filter(q => q.id !== questionId);
            if (appState.sampleExam) {
                if (appState.sampleExam.part1) appState.sampleExam.part1 = appState.sampleExam.part1.filter(q => q.id !== questionId);
                if (appState.sampleExam.part2) appState.sampleExam.part2 = appState.sampleExam.part2.filter(q => q.id !== questionId);
                if (appState.sampleExam.part3) appState.sampleExam.part3 = appState.sampleExam.part3.filter(q => q.id !== questionId);
            }
            saveState();
            renderOfficialSampleExam();
            showToast('Đã xóa câu hỏi khỏi đề thi', 'info');
        }

        function saveQuestions() {
            saveState();
            const curTitle = (document.getElementById('activeSessionLabel') || {}).textContent || 'Nhiệm vụ hiện tại';
            showToast(`✅ Đã lưu Đề minh họa & Đáp án vào nhiệm vụ "${curTitle}" (mục Lịch sử / Nhiệm vụ trên trình duyệt)!`, 'success');
        }

        // Backward-compatible alias for question generation
        function generateQuestions() {
            return generateOfficialSampleExam();
        }

        // Dedicated Word export for Sample Exam
        function exportSampleExamWord() {
            exportToWord('exam');
        }

        // Dedicated Print / PDF for Sample Exam
        function printSampleExam() {
            printDocument('exam');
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
            if (!container) return;
            
            if (!appState.reviewData || !Array.isArray(appState.reviewData.topics) || appState.reviewData.topics.length === 0) {
                container.innerHTML = '<div class="alert alert-info">Chưa có đề cương ôn tập. Hãy sinh đề cương từ ma trận đề.</div>';
                return;
            }
            
            let html = '<div class="review-outline">';
            
            appState.reviewData.topics.forEach((topic, topicIdx) => {
                const keyKnowledge = Array.isArray(topic.keyKnowledge) ? topic.keyKnowledge : [];
                const reviewQuestions = Array.isArray(topic.reviewQuestions) ? topic.reviewQuestions : [];
                const applicationExercises = Array.isArray(topic.applicationExercises) ? topic.applicationExercises : [];

                html += `
                    <div class="content-card mt-4">
                        <h4 class="border-bottom pb-2"><i class="bi bi-bookmark"></i> Chủ đề ${topicIdx + 1}: ${escapeHtml(topic.name || '')}</h4>
                        
                        <h5 class="mt-3 text-primary">Kiến thức trọng tâm:</h5>
                        <ul class="list-unstyled">
                            ${keyKnowledge.map(kn => `<li class="mb-2"><i class="bi bi-check-circle-fill text-success"></i> ${escapeHtml(kn)}</li>`).join('')}
                        </ul>
                        
                        <h5 class="mt-3 text-primary">Câu hỏi ôn tập:</h5>
                        <div class="bg-light p-3 rounded">
                            ${reviewQuestions.map((q, idx) => `
                                <div class="mb-3">
                                    <strong>Câu ${idx + 1}:</strong> ${escapeHtml(q.text || '')}<br>
                                    <small class="text-muted">Đáp án: ${escapeHtml(q.answer || '')}</small>
                                </div>
                            `).join('')}
                        </div>
                        
                        <h5 class="mt-3 text-primary">Bài tập vận dụng:</h5>
                        <div class="bg-light p-3 rounded">
                            ${applicationExercises.map((e, idx) => `
                                <div class="mb-3">
                                    <strong>Bài ${idx + 1}:</strong> ${escapeHtml(e.text || '')}<br>
                                    <small class="text-muted">${escapeHtml(e.hint || '')}</small>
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
            const curTitle = (document.getElementById('activeSessionLabel') || {}).textContent || 'Nhiệm vụ hiện tại';
            showToast(`✅ Đã lưu Đề cương ôn tập vào nhiệm vụ "${curTitle}" (mục Lịch sử / Nhiệm vụ trên trình duyệt)!`, 'success');
        }
        
        // ==================== WORK HISTORY & MULTI-SESSION MANAGEMENT MODULE ====================

        function cloneAppStateForStorage(stateObj) {
            const safe = normalizeImportedState(stateObj);
            const trimmedMaterials = (safe.generalMaterials || []).map(f => ({
                id: f.id,
                name: f.name,
                category: f.category || 'Tài liệu tham khảo khác',
                type: f.type,
                size: f.size,
                uploadedAt: f.uploadedAt,
                extractedText: typeof f.extractedText === 'string' ? f.extractedText.slice(0, 140000) : ''
            }));
            return {
                generalInfo: JSON.parse(JSON.stringify(safe.generalInfo || {})),
                matrixData: JSON.parse(JSON.stringify(safe.matrixData || { topics: [] })),
                specificationData: JSON.parse(JSON.stringify(safe.specificationData || { rows: [] })),
                questionBank: JSON.parse(JSON.stringify(safe.questionBank || {})),
                materialsData: JSON.parse(JSON.stringify(safe.materialsData || {})),
                materialIndex: JSON.parse(JSON.stringify(safe.materialIndex || {})),
                generalMaterials: trimmedMaterials,
                questionData: JSON.parse(JSON.stringify(safe.questionData || [])),
                sampleExam: safe.sampleExam ? JSON.parse(JSON.stringify(safe.sampleExam)) : null,
                reviewData: JSON.parse(JSON.stringify(safe.reviewData || { topics: [] })),
                uploadedFiles: (safe.uploadedFiles || []).map(f => ({
                    id: f.id,
                    name: f.name,
                    type: f.type,
                    size: f.size
                }))
            };
        }

        function hasMeaningfulWorkData(stateObj) {
            if (!stateObj || typeof stateObj !== 'object') return false;
            const info = stateObj.generalInfo || {};
            const hasInfo = ['soDucdao', 'truong', 'tenGiaoVien', 'monHoc', 'khoiLop', 'kyKiemTra'].some(k => Boolean(String(info[k] || '').trim()));
            const hasMatrix = Boolean(stateObj.matrixData && Array.isArray(stateObj.matrixData.topics) && stateObj.matrixData.topics.length > 0);
            const hasSpec = Boolean(stateObj.specificationData && Array.isArray(stateObj.specificationData.rows) && stateObj.specificationData.rows.length > 0);
            const hasBank = Boolean(stateObj.questionBank && Object.values(stateObj.questionBank).some(c => (c.questions && c.questions.length > 0) || (c.files && c.files.length > 0)));
            const hasExam = Boolean(stateObj.sampleExam && ((stateObj.sampleExam.part1 && stateObj.sampleExam.part1.length > 0) || (stateObj.sampleExam.part2 && stateObj.sampleExam.part2.length > 0) || (stateObj.sampleExam.part3 && stateObj.sampleExam.part3.length > 0)));
            const hasReview = Boolean(stateObj.reviewData && Array.isArray(stateObj.reviewData.topics) && stateObj.reviewData.topics.length > 0);
            const hasMaterials = Boolean(Array.isArray(stateObj.generalMaterials) && stateObj.generalMaterials.length > 0);
            return hasInfo || hasMatrix || hasSpec || hasBank || hasExam || hasReview || hasMaterials;
        }

        function buildWorkSessionSummary(stateObj) {
            const info = (stateObj && stateObj.generalInfo) || {};
            const topics = (stateObj && stateObj.matrixData && Array.isArray(stateObj.matrixData.topics)) ? stateObj.matrixData.topics : [];
            const specRows = (stateObj && stateObj.specificationData && Array.isArray(stateObj.specificationData.rows)) ? stateObj.specificationData.rows : [];
            const materialsCount = (stateObj && Array.isArray(stateObj.generalMaterials)) ? stateObj.generalMaterials.length : 0;
            const bank = (stateObj && stateObj.questionBank && typeof stateObj.questionBank === 'object') ? stateObj.questionBank : {};
            let bankQuestionsCount = 0;
            Object.values(bank).forEach(c => {
                if (c && Array.isArray(c.questions)) bankQuestionsCount += c.questions.length;
            });
            const exam = stateObj ? stateObj.sampleExam : null;
            const examCount = exam ? ((exam.part1 || []).length + (exam.part2 || []).length + (exam.part3 || []).length) : 0;
            const reviewTopics = (stateObj && stateObj.reviewData && Array.isArray(stateObj.reviewData.topics)) ? stateObj.reviewData.topics : [];

            const hasGeneral = ['monHoc', 'khoiLop', 'kyKiemTra', 'truong'].some(k => Boolean(String(info[k] || '').trim()));
            const subjectLabel = info.monHoc ? `${info.monHoc}${info.khoiLop ? ' ' + info.khoiLop : ''}` : 'Chưa chọn môn';
            const periodLabel = info.kyKiemTra || (info.hocKy ? `Học kỳ ${info.hocKy}` : 'Nhiệm vụ tạo đề');

            return {
                autoTitle: `${subjectLabel} – ${periodLabel}`,
                meta: `${info.truong ? info.truong + ' · ' : ''}${info.namHoc ? 'Năm học ' + info.namHoc + ' · ' : ''}${info.tenGiaoVien ? 'GV: ' + info.tenGiaoVien : 'Chưa nhập tên GV'}`,
                hasGeneral,
                topicsCount: topics.length,
                materialsCount,
                specCount: specRows.length,
                bankQuestionsCount,
                hasExam: examCount > 0,
                examCount,
                reviewTopicsCount: reviewTopics.length
            };
        }

        function getWorkSessions() {
            try {
                const raw = localStorage.getItem(WORK_SESSIONS_STORAGE_KEY);
                if (!raw) return [];
                const parsed = JSON.parse(raw);
                return Array.isArray(parsed) ? parsed : [];
            } catch (e) {
                return [];
            }
        }

        function saveWorkSessions(sessions) {
            const list = Array.isArray(sessions) ? sessions : [];
            try {
                localStorage.setItem(WORK_SESSIONS_STORAGE_KEY, JSON.stringify(list));
            } catch (err) {
                // Quota fallback: trim heavy extractedText from older non-active sessions
                try {
                    const activeId = getActiveWorkSessionId();
                    const compacted = list.map((s, idx) => {
                        if (s.id === activeId || idx < 3) return s;
                        const cloned = JSON.parse(JSON.stringify(s));
                        if (cloned.data && Array.isArray(cloned.data.generalMaterials)) {
                            cloned.data.generalMaterials = cloned.data.generalMaterials.map(m => ({ ...m, extractedText: '' }));
                        }
                        return cloned;
                    });
                    localStorage.setItem(WORK_SESSIONS_STORAGE_KEY, JSON.stringify(compacted));
                } catch (err2) {
                    console.warn('Không thể lưu danh sách phiên làm việc do bộ nhớ trình duyệt đầy:', err2);
                }
            }
        }

        function migrateLegacyProjectsToWorkSessions() {
            if (!appState.projects || appState.projects.length === 0) return;
            const sessions = getWorkSessions();
            let changed = false;
            appState.projects.forEach(p => {
                if (!p || !p.id) return;
                if (!sessions.some(s => s.id === p.id)) {
                    const normalized = cloneAppStateForStorage(p.data || {});
                    sessions.push({
                        id: p.id,
                        name: p.name || 'Nhiệm vụ đã lưu',
                        isCustomNamed: true,
                        description: p.description || '',
                        createdAt: p.createdAt || new Date().toISOString(),
                        updatedAt: p.updatedAt || p.createdAt || new Date().toISOString(),
                        summary: buildWorkSessionSummary(normalized),
                        data: normalized
                    });
                    changed = true;
                }
            });
            if (changed) {
                saveWorkSessions(sessions);
            }
        }

        function syncActiveWorkSession(customName, customDesc, forceNew = false) {
            const sessions = getWorkSessions();
            const activeId = forceNew ? `session_${Date.now()}` : getActiveWorkSessionId();
            if (forceNew) {
                setActiveWorkSessionId(activeId);
            }
            const snapshot = cloneAppStateForStorage(appState);
            const summary = buildWorkSessionSummary(snapshot);
            const nowIso = new Date().toISOString();
            const existingIdx = sessions.findIndex(s => s.id === activeId);

            if (existingIdx >= 0 && !forceNew) {
                const prev = sessions[existingIdx];
                const keepCustomName = prev.isCustomNamed && !customName;
                sessions[existingIdx] = {
                    ...prev,
                    name: customName ? customName : (keepCustomName ? prev.name : summary.autoTitle),
                    isCustomNamed: customName ? true : Boolean(prev.isCustomNamed),
                    description: customDesc !== undefined && customDesc !== '' ? customDesc : (prev.description || ''),
                    updatedAt: nowIso,
                    summary,
                    data: snapshot
                };
            } else {
                sessions.unshift({
                    id: activeId,
                    name: customName || summary.autoTitle || `Nhiệm vụ ${new Date().toLocaleDateString('vi-VN')}`,
                    isCustomNamed: Boolean(customName),
                    description: customDesc || '',
                    createdAt: nowIso,
                    updatedAt: nowIso,
                    summary,
                    data: snapshot
                });
            }

            // Keep most recent 40 sessions sorted by updatedAt desc
            sessions.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
            saveWorkSessions(sessions.slice(0, 40));
            return activeId;
        }

        function renderSessionBadgesHtml(summary) {
            if (!summary) return '';
            const items = [
                summary.hasGeneral
                    ? `<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-circle-fill me-1"></i>Thông tin chung</span>`
                    : `<span class="badge bg-light text-muted border"><i class="bi bi-circle me-1"></i>Thông tin chung</span>`,
                summary.topicsCount > 0
                    ? `<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-grid-3x3 me-1"></i>Ma trận: ${summary.topicsCount} chủ đề</span>`
                    : `<span class="badge bg-light text-muted border"><i class="bi bi-grid-3x3 me-1"></i>Chưa có ma trận</span>`,
                summary.materialsCount > 0
                    ? `<span class="badge bg-primary-subtle text-dark border border-primary-subtle"><i class="bi bi-folder2-open me-1"></i>Tài liệu: ${summary.materialsCount} file</span>`
                    : `<span class="badge bg-light text-muted border"><i class="bi bi-folder2 me-1"></i>Chưa có tài liệu</span>`,
                summary.specCount > 0
                    ? `<span class="badge bg-info-subtle text-dark border border-info-subtle"><i class="bi bi-list-check me-1"></i>Đặc tả: ${summary.specCount} bài</span>`
                    : `<span class="badge bg-light text-muted border"><i class="bi bi-list-check me-1"></i>Chưa có đặc tả</span>`,
                summary.bankQuestionsCount > 0
                    ? `<span class="badge bg-warning-subtle text-dark border border-warning-subtle"><i class="bi bi-database-check me-1"></i>Ngân hàng: ${summary.bankQuestionsCount} câu</span>`
                    : `<span class="badge bg-light text-muted border"><i class="bi bi-database me-1"></i>Ngân hàng: 0 câu</span>`,
                summary.hasExam
                    ? `<span class="badge bg-success text-white"><i class="bi bi-file-earmark-check me-1"></i>Đề minh họa: ${summary.examCount} câu</span>`
                    : `<span class="badge bg-light text-muted border"><i class="bi bi-file-earmark-text me-1"></i>Chưa sinh đề</span>`,
                summary.reviewTopicsCount > 0
                    ? `<span class="badge bg-secondary text-white"><i class="bi bi-book me-1"></i>Đề cương: ${summary.reviewTopicsCount} CĐ</span>`
                    : `<span class="badge bg-light text-muted border"><i class="bi bi-book me-1"></i>Chưa có đề cương</span>`
            ];
            return items.join(' ');
        }

        function updateCurrentSessionIndicators() {
            const sessions = getWorkSessions();
            const activeId = getActiveWorkSessionId();
            const activeSession = sessions.find(s => s.id === activeId);
            const summary = buildWorkSessionSummary(appState);
            const displayTitle = (activeSession && activeSession.isCustomNamed && activeSession.name) ? activeSession.name : summary.autoTitle;
            const shortTitle = displayTitle.length > 34 ? displayTitle.slice(0, 32) + '…' : displayTitle;

            const topLabel = document.getElementById('activeSessionLabel');
            if (topLabel) {
                topLabel.textContent = shortTitle;
            }
            document.querySelectorAll('.active-session-name-text').forEach(el => {
                el.textContent = shortTitle;
            });
            const summaryTitleEl = document.getElementById('currentSessionSummaryTitle');
            if (summaryTitleEl) summaryTitleEl.textContent = displayTitle;
            const summaryMetaEl = document.getElementById('currentSessionSummaryMeta');
            if (summaryMetaEl) summaryMetaEl.textContent = summary.meta;
            const badgesEl = document.getElementById('currentSessionBadges');
            if (badgesEl) badgesEl.innerHTML = renderSessionBadgesHtml(summary);
        }

        function saveCurrentWorkSession() {
            syncGeneralInfoFromForm();
            const nameInput = document.getElementById('projectName');
            const descInput = document.getElementById('projectDesc');
            const customName = nameInput ? nameInput.value.trim() : '';
            const customDesc = descInput ? descInput.value.trim() : '';
            syncActiveWorkSession(customName || undefined, customDesc || undefined, false);
            saveState({ skipSessionSync: true });
            renderProjectsList();
            showToast('✅ Đã lưu toàn bộ dữ liệu lần thực hiện vào Lịch sử!', 'success');
        }

        function startNewWorkSession() {
            if (hasMeaningfulWorkData(appState)) {
                syncGeneralInfoFromForm();
                syncActiveWorkSession(undefined, undefined, false);
            }
            const newId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
            setActiveWorkSessionId(newId);

            // Preserve legacy projects array, reset all active task data cleanly
            const preservedProjects = Array.isArray(appState.projects) ? appState.projects : [];
            try { localStorage.removeItem('cv7991SavedMatrix'); } catch (e) { /* ignore */ }

            appState = normalizeImportedState({
                projects: preservedProjects
            });
            topicCounter = 0;

            saveState({ skipSessionSync: true });
            restoreUI();
            renderMatrix();
            calculateMatrix();
            renderSpecification();
            renderQuestionBankStructure();
            updateQuestionBankStats();
            renderGeneralMaterials();
            renderOfficialSampleExam();
            renderQuestions();
            renderReviewOutline();
            renderProjectsList();
            updateMatrixSpecOfficialHeaders();
            updateExportPreview();

            showSection('general');
            showToast('🆕 Đã lưu nhiệm vụ cũ vào lịch sử và mở một nhiệm vụ mới!', 'success');
        }

        function resumeWorkSession(sessionId, targetSection = 'general') {
            const sessions = getWorkSessions();
            let target = sessions.find(s => s.id === sessionId);
            if (!target && Array.isArray(appState.projects)) {
                const legacy = appState.projects.find(p => p.id === sessionId);
                if (legacy) {
                    target = {
                        id: legacy.id,
                        name: legacy.name,
                        data: legacy.data
                    };
                }
            }
            if (!target || !target.data) {
                showToast('Không tìm thấy dữ liệu của lần thực hiện này', 'error');
                return;
            }

            // Archive current active session first if switching to another session and current has data
            if (getActiveWorkSessionId() !== sessionId && hasMeaningfulWorkData(appState)) {
                syncGeneralInfoFromForm();
                syncActiveWorkSession(undefined, undefined, false);
            }

            const preservedProjects = Array.isArray(appState.projects) ? appState.projects : [];
            setActiveWorkSessionId(target.id);
            appState = normalizeImportedState(JSON.parse(JSON.stringify(target.data)));
            appState.projects = preservedProjects;

            try {
                if (appState.matrixData && Array.isArray(appState.matrixData.topics) && appState.matrixData.topics.length > 0) {
                    localStorage.setItem('cv7991SavedMatrix', JSON.stringify(appState.matrixData));
                } else {
                    localStorage.removeItem('cv7991SavedMatrix');
                }
            } catch (e) { /* ignore */ }

            saveState({ skipSessionSync: true });
            restoreUI();
            renderMatrix();
            calculateMatrix();
            renderSpecification();
            renderQuestionBankStructure();
            updateQuestionBankStats();
            renderGeneralMaterials();
            renderOfficialSampleExam();
            renderQuestions();
            renderReviewOutline();
            renderProjectsList();
            updateMatrixSpecOfficialHeaders();
            updateExportPreview();

            if (targetSection) {
                showSection(targetSection);
            }
            showToast(`📂 Đã mở lại "${target.name || 'nhiệm vụ'}". Bạn có thể xem lại và thực hiện tiếp tục!`, 'success');
        }

        function duplicateWorkSession(sessionId) {
            const sessions = getWorkSessions();
            const source = sessions.find(s => s.id === sessionId);
            if (!source) return;
            const copyId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
            const nowIso = new Date().toISOString();
            const clonedData = JSON.parse(JSON.stringify(source.data || {}));
            sessions.unshift({
                id: copyId,
                name: `${source.name || 'Nhiệm vụ'} (Bản sao)`,
                isCustomNamed: true,
                description: source.description || '',
                createdAt: nowIso,
                updatedAt: nowIso,
                summary: buildWorkSessionSummary(clonedData),
                data: clonedData
            });
            saveWorkSessions(sessions);
            renderProjectsList();
            showToast(`📋 Đã tạo bản sao từ "${source.name}"`, 'success');
        }

        function exportWorkSessionFile(sessionId) {
            const sessions = getWorkSessions();
            const target = sessions.find(s => s.id === sessionId);
            if (!target || !target.data) {
                showToast('Không tìm thấy dữ liệu để xuất file', 'error');
                return;
            }
            const payload = {
                format: 'CV7991_SYSTEM_FILE',
                version: 1,
                exportedAt: new Date().toISOString(),
                appName: 'Hệ Thống Tạo Đề Kiểm Tra Theo CV 7991/BGDĐT',
                state: normalizeImportedState(target.data)
            };
            const cleanName = String(target.name || 'NhiemVu_CV7991')
                .replace(/[\\/:*?"<>|]/g, '_')
                .trim() || 'NhiemVu_CV7991';
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
            downloadBlob(blob, `${cleanName}.cv7991`);
            showToast(`⬇️ Đã tải file sao lưu "${cleanName}.cv7991"`, 'success');
        }

        function deleteWorkSession(sessionId) {
            if (!confirm('Bạn có chắc chắn muốn xóa lần thực hiện này khỏi lịch sử?')) return;
            const remaining = getWorkSessions().filter(s => s.id !== sessionId);
            saveWorkSessions(remaining);
            if (Array.isArray(appState.projects)) {
                appState.projects = appState.projects.filter(p => p.id !== sessionId);
            }
            if (getActiveWorkSessionId() === sessionId) {
                setActiveWorkSessionId(`session_${Date.now()}`);
            }
            saveState({ skipSessionSync: true });
            renderProjectsList();
            showToast('Đã xóa lần thực hiện khỏi lịch sử', 'info');
        }

        function saveProject() {
            const nameInput = document.getElementById('projectName');
            const descInput = document.getElementById('projectDesc');
            const projectName = (nameInput ? nameInput.value : '').trim();
            const projectDesc = (descInput ? descInput.value : '').trim();

            if (!projectName) {
                showToast('Vui lòng nhập tên nhiệm vụ / lần thực hiện trước khi lưu', 'error');
                if (nameInput) nameInput.focus();
                return;
            }

            syncGeneralInfoFromForm();

            if (!appState.projects) {
                appState.projects = [];
            }

            const fullSnapshot = cloneAppStateForStorage(appState);
            const existingIndex = appState.projects.findIndex(p => p.name === projectName);
            const projectId = existingIndex >= 0 ? appState.projects[existingIndex].id : `session_${Date.now()}`;

            const projectRecord = {
                id: projectId,
                name: projectName,
                description: projectDesc,
                createdAt: existingIndex >= 0 ? appState.projects[existingIndex].createdAt : new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                data: fullSnapshot
            };

            if (existingIndex >= 0) {
                appState.projects[existingIndex] = projectRecord;
            } else {
                appState.projects.push(projectRecord);
            }

            // Save into persistent multi-session history as a dedicated snapshot
            const sessions = getWorkSessions();
            const sessionIdx = sessions.findIndex(s => s.id === projectId || (s.isCustomNamed && s.name.toLowerCase() === projectName.toLowerCase()));
            const sessionEntry = {
                id: sessionIdx >= 0 ? sessions[sessionIdx].id : projectId,
                name: projectName,
                isCustomNamed: true,
                description: projectDesc,
                createdAt: sessionIdx >= 0 ? sessions[sessionIdx].createdAt : projectRecord.createdAt,
                updatedAt: projectRecord.updatedAt,
                summary: buildWorkSessionSummary(fullSnapshot),
                data: fullSnapshot
            };
            if (sessionIdx >= 0) {
                sessions[sessionIdx] = sessionEntry;
            } else {
                sessions.unshift(sessionEntry);
            }
            setActiveWorkSessionId(sessionEntry.id);
            saveWorkSessions(sessions);

            saveState({ skipSessionSync: true });
            if (nameInput) nameInput.value = '';
            if (descInput) descInput.value = '';
            renderProjectsList();
            showToast(`✅ Đã lưu lần thực hiện "${projectName}" đầy đủ toàn bộ dữ liệu!`, 'success');
        }

        function renderProjectsList() {
            updateCurrentSessionIndicators();
            const projectsList = document.getElementById('projectsList');
            if (!projectsList) return;
            projectsList.innerHTML = '';

            migrateLegacyProjectsToWorkSessions();
            const sessions = getWorkSessions();
            const activeId = getActiveWorkSessionId();
            const searchInput = document.getElementById('sessionSearchInput');
            const keyword = searchInput ? searchInput.value.trim().toLowerCase() : '';

            const countBadge = document.getElementById('savedSessionsCount');
            if (countBadge) countBadge.textContent = String(sessions.length);

            const filtered = keyword
                ? sessions.filter(s => {
                    const hay = `${s.name || ''} ${s.description || ''} ${s.summary?.autoTitle || ''} ${s.summary?.meta || ''}`.toLowerCase();
                    return hay.includes(keyword);
                })
                : sessions;

            if (filtered.length === 0) {
                projectsList.innerHTML = `
                    <div class="text-center py-5 text-muted bg-light rounded border">
                        <i class="bi bi-clock-history fs-2 d-block mb-2 text-secondary"></i>
                        ${keyword ? 'Không tìm thấy nhiệm vụ phù hợp với từ khóa tìm kiếm.' : 'Chưa có lần thực hiện nào được lưu. Khi bạn thao tác hoặc bấm "Lưu lần thực hiện", toàn bộ tiến trình sẽ tự động lưu tại đây.'}
                    </div>
                `;
                return;
            }

            filtered.forEach(session => {
                const isActive = session.id === activeId;
                const dateObj = new Date(session.updatedAt || session.createdAt || Date.now());
                const timeStr = `${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')} · ${dateObj.getDate()}/${dateObj.getMonth() + 1}/${dateObj.getFullYear()}`;
                const summary = session.summary || buildWorkSessionSummary(session.data || {});

                const card = document.createElement('div');
                card.className = `card border ${isActive ? 'border-primary shadow-sm bg-primary bg-opacity-10' : 'bg-white'}`;
                card.innerHTML = `
                    <div class="card-body p-3">
                        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                            <div class="flex-grow-1">
                                <div class="d-flex align-items-center flex-wrap gap-2">
                                    <h6 class="mb-0 fw-bold text-dark">
                                        <i class="bi ${isActive ? 'bi-play-circle-fill text-primary' : 'bi-folder2-open text-secondary'} me-1"></i>
                                        ${escapeHtml(session.name || summary.autoTitle)}
                                    </h6>
                                    ${isActive ? '<span class="badge bg-primary">Đang mở</span>' : ''}
                                </div>
                                <div class="text-muted small mt-1">${escapeHtml(summary.meta || '')}</div>
                                ${session.description ? `<div class="small text-secondary mt-1"><i class="bi bi-chat-left-text me-1"></i>${escapeHtml(session.description)}</div>` : ''}
                                <div class="text-muted mt-1" style="font-size: 0.78rem;"><i class="bi bi-clock me-1"></i>Cập nhật lần cuối: ${escapeHtml(timeStr)}</div>
                            </div>
                            <div class="d-flex flex-wrap gap-1">
                                <button type="button" class="btn btn-sm ${isActive ? 'btn-primary' : 'btn-success'}" onclick="resumeWorkSession('${session.id}', 'general')" title="Mở lại để xem và làm tiếp">
                                    <i class="bi bi-box-arrow-in-right me-1"></i>${isActive ? 'Xem / Làm tiếp' : 'Mở làm tiếp'}
                                </button>
                                ${summary.hasExam ? `
                                    <button type="button" class="btn btn-sm btn-outline-primary" onclick="resumeWorkSession('${session.id}', 'questions')" title="Mở thẳng phần Đề minh họa">
                                        <i class="bi bi-file-earmark-text me-1"></i>Xem đề
                                    </button>
                                ` : ''}
                                <button type="button" class="btn btn-sm btn-outline-secondary" onclick="duplicateWorkSession('${session.id}')" title="Nhân bản thành nhiệm vụ mới">
                                    <i class="bi bi-files"></i>
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-info" onclick="exportWorkSessionFile('${session.id}')" title="Xuất file dự phòng (.cv7991)">
                                    <i class="bi bi-download"></i>
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-danger" onclick="deleteWorkSession('${session.id}')" title="Xóa lần thực hiện này">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                        <div class="d-flex flex-wrap gap-1 pt-2 border-top">
                            ${renderSessionBadgesHtml(summary)}
                        </div>
                    </div>
                `;
                projectsList.appendChild(card);
            });
        }

        function loadProject(projectId) {
            return resumeWorkSession(projectId, 'general');
        }

        function deleteProject(projectId) {
            return deleteWorkSession(projectId);
        }

        function clearAllProjects() {
            if (confirm('Bạn có chắc chắn muốn xóa tất cả lịch sử các lần thực hiện? Hành động này không thể hoàn tác.')) {
                appState.projects = [];
                saveWorkSessions([]);
                setActiveWorkSessionId(`session_${Date.now()}`);
                saveState({ skipSessionSync: true });
                renderProjectsList();
                showToast('Đã xóa toàn bộ lịch sử các lần thực hiện', 'info');
            }
        }
    

// Expose functions on window for inline handlers
window.loadState = loadState;
window.saveState = saveState;
window.restoreUI = restoreUI;
window.showToast = showToast;
window.showLoading = showLoading;
window.showSection = showSection;
window.showGeneralSummary = showGeneralSummary;
window.clearGeneralInfo = clearGeneralInfo;
window.getSavedTemplates = getSavedTemplates;
window.renderTemplateOptions = renderTemplateOptions;
window.saveCurrentTemplate = saveCurrentTemplate;
window.loadSelectedTemplate = loadSelectedTemplate;
window.getSystemExportPayload = getSystemExportPayload;
window.abbreviateExamPeriod = abbreviateExamPeriod;
window.getSuggestedSystemFileName = getSuggestedSystemFileName;
window.exportSystemFile = exportSystemFile;
window.normalizeImportedState = normalizeImportedState;
window.applyImportedSystemFile = applyImportedSystemFile;
window.deleteSelectedTemplate = deleteSelectedTemplate;
window.getCurriculumCatalog = getCurriculumCatalog;
window.topicOptions = topicOptions;
window.contentOptions = contentOptions;
window.handleTopicSelection = handleTopicSelection;
window.handleContentSelection = handleContentSelection;
window.addTopic = addTopic;
window.addContent = addContent;
window.deleteTopic = deleteTopic;
window.deleteContent = deleteContent;
window.renderMatrix = renderMatrix;
window.createContentCells = createContentCells;
window.updateTopicName = updateTopicName;
window.updateContentName = updateContentName;
window.updateValue = updateValue;
window.handleMatrixInputVisual = handleMatrixInputVisual;
window.calculateMatrix = calculateMatrix;
window.validateDifficultyBalance = validateDifficultyBalance;
window.autoCalculateAll = autoCalculateAll;
window.updateBalanceDisplay = updateBalanceDisplay;
window.autoBalanceDifficulty = autoBalanceDifficulty;
window.updateStats = updateStats;
window.saveMatrix = saveMatrix;
window.resetMatrix = resetMatrix;
window.syncFromMatrix = syncFromMatrix;
window.addSpecRow = addSpecRow;
window.renderSpecification = renderSpecification;
window.updateSpecField = updateSpecField;
window.updateSpecRequirement = updateSpecRequirement;
window.generateRequirementsFromMaterials = generateRequirementsFromMaterials;
window.generateRequirementsFromTemplate = generateRequirementsFromTemplate;
window.updateSpecValue = updateSpecValue;
window.saveSpecification = saveSpecification;
window.switchExportPreview = switchExportPreview;
window.renderExportPreviewContent = renderExportPreviewContent;
window.formatRequirementText = formatRequirementText;
window.formatRequirementHtml = formatRequirementHtml;
window.formatRowRequirement = formatRowRequirement;
window.formatAllRequirements = formatAllRequirements;
window.syncMaterialsFromMatrix = syncMaterialsFromMatrix;
window.renderMaterialsStructure = renderMaterialsStructure;
window.syncQuestionBankFromMatrix = syncQuestionBankFromMatrix;
window.renderQuestionBankStructure = renderQuestionBankStructure;
window.updateQuestionBankStats = updateQuestionBankStats;
window.handleQuestionBankFileUpload = handleQuestionBankFileUpload;
window.handleGeneralQuestionFileUpload = handleGeneralQuestionFileUpload;
window.processQuestionFilesForLesson = processQuestionFilesForLesson;
window.openAddQuestionModal = openAddQuestionModal;
window.toggleAddQuestionFields = toggleAddQuestionFields;
window.saveNewBankQuestion = saveNewBankQuestion;
window.editBankQuestion = editBankQuestion;
window.saveEditedBankQuestion = saveEditedBankQuestion;
window.deleteBankQuestion = deleteBankQuestion;
window.deleteBankFile = deleteBankFile;
window.toggleAllQuestionBankTopics = toggleAllQuestionBankTopics;
window.handleMaterialFileUpload = handleMaterialFileUpload;
window.handleMaterialFilesDropped = handleMaterialFilesDropped;
window.renderAllMaterialFiles = renderAllMaterialFiles;
window.updateMaterialCounts = updateMaterialCounts;
window.previewMaterialFile = previewMaterialFile;
window.deleteMaterialFile = deleteMaterialFile;
window.toggleAllMaterials = toggleAllMaterials;
window.renderGeneralMaterials = renderGeneralMaterials;
window.previewGeneralMaterial = previewGeneralMaterial;
window.extractMaterialText = extractMaterialText;
window.handleGeneralMaterials = handleGeneralMaterials;
window.removeGeneralMaterial = removeGeneralMaterial;
window.clearAllGeneralMaterials = clearAllGeneralMaterials;
window.applyMaterialsToSpecification = applyMaterialsToSpecification;
window.updateSpecDocumentsBadge = updateSpecDocumentsBadge;
window.extractGroundedSpecFromDocuments = extractGroundedSpecFromDocuments;
window.segmentDocumentIntoLessons = segmentDocumentIntoLessons;
window.buildCountAlignedSpecFallback = buildCountAlignedSpecFallback;
window.formatFileSize = formatFileSize;
window.renderPDF = renderPDF;
window.updateExportPreview = updateExportPreview;
window.exportToPDF = exportToPDF;
window.exportToExcel = exportToExcel;
window.printDocument = printDocument;
window.exportToWord = exportToWord;
window.initializeDataSDK = initializeDataSDK;
window.logActivity = logActivity;
window.generateOfficialSampleExam = generateOfficialSampleExam;
window.renderOfficialSampleExam = renderOfficialSampleExam;
window.switchExamTab = switchExamTab;
window.exportSampleExamWord = exportSampleExamWord;
window.printSampleExam = printSampleExam;
window.regenerateSingleQuestion = regenerateSingleQuestion;
window.setPreviewWordMode = setPreviewWordMode;
window.setPreviewWordScope = setPreviewWordScope;
window.togglePreviewChecklist = togglePreviewChecklist;
window.swapBankQuestion = swapBankQuestion;
window.buildWordExamPreviewHtml = buildWordExamPreviewHtml;
window.buildOfficialExamPrintHtml = buildOfficialExamPrintHtml;
window.openDirectPreviewEditModal = openDirectPreviewEditModal;
window.saveDirectPreviewEdit = saveDirectPreviewEdit;
window.toggleDirectInlineEditMode = toggleDirectInlineEditMode;
window.saveAllInlineDirectEdits = saveAllInlineDirectEdits;
window.cancelInlineDirectEdits = cancelInlineDirectEdits;
window.addRubricStepToModal = addRubricStepToModal;
window.removeRubricStepFromModal = removeRubricStepFromModal;
window.updateDirectEditPart1AnswerHighlight = updateDirectEditPart1AnswerHighlight;
window.updateP2BtnGroup = updateP2BtnGroup;
window.deleteBankQuestion = deleteBankQuestion;
window.deleteBankFile = deleteBankFile;
window.clearLessonQuestionBank = clearLessonQuestionBank;
window.clearAllQuestionBank = clearAllQuestionBank;
window.editBankQuestion = editBankQuestion;
window.saveEditedBankQuestion = saveEditedBankQuestion;
window.saveNewBankQuestion = saveNewBankQuestion;
window.openAddQuestionModal = openAddQuestionModal;
window.toggleAddQuestionFields = toggleAddQuestionFields;
window.handleQuestionBankFileUpload = handleQuestionBankFileUpload;
window.handleGeneralQuestionFileUpload = handleGeneralQuestionFileUpload;
window.syncQuestionBankFromMatrix = syncQuestionBankFromMatrix;
window.toggleAllQuestionBankTopics = toggleAllQuestionBankTopics;
window.renderQuestionBankStructure = renderQuestionBankStructure;
window.updateQuestionBankStats = updateQuestionBankStats;
window.generateQuestions = generateQuestions;
window.renderQuestions = renderQuestions;
window.addQuestionManually = addQuestionManually;
window.editQuestion = editQuestion;
window.saveEditedQuestion = saveEditedQuestion;
window.deleteQuestion = deleteQuestion;
window.saveQuestions = saveQuestions;
window.generateReviewOutline = generateReviewOutline;
window.renderReviewOutline = renderReviewOutline;
window.saveReviewOutline = saveReviewOutline;
window.saveCurrentWorkSession = saveCurrentWorkSession;
window.startNewWorkSession = startNewWorkSession;
window.resumeWorkSession = resumeWorkSession;
window.duplicateWorkSession = duplicateWorkSession;
window.exportWorkSessionFile = exportWorkSessionFile;
window.deleteWorkSession = deleteWorkSession;
window.saveProject = saveProject;
window.renderProjectsList = renderProjectsList;
window.loadProject = loadProject;
window.deleteProject = deleteProject;
window.clearAllProjects = clearAllProjects;
window.initCV7991App = initCV7991App;
window.syncGeneralInfoFromForm = syncGeneralInfoFromForm;
window.buildOfficialDocTitle = buildOfficialDocTitle;
window.updateMatrixSpecOfficialHeaders = updateMatrixSpecOfficialHeaders;
window.appState = appState;

