const fs = require('fs');

let code = fs.readFileSync('src/cv7991App.js', 'utf8');

const previewFunctions = `
let currentExportPreviewTab = "specification";

function switchExportPreview(tab) {
    currentExportPreviewTab = tab;
    const info = appState.generalInfo;
    const titlePrefix = tab === 'specification' ? 'BẢN ĐẶC TẢ ' : 'MA TRẬN ';
    document.getElementById('exportTitle').textContent = info.kyKiemTra ? titlePrefix + info.kyKiemTra.toUpperCase() : titlePrefix + 'ĐỀ KIỂM TRA GIỮA KỲ I';
    renderExportPreviewContent(tab);
}

function renderExportPreviewContent(tab) {
    if (!tab) tab = currentExportPreviewTab;
    const content = document.getElementById('exportContent');
    if (!content) return;
    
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
                    '<button type="button" class="btn btn-outline-primary" onclick="switchExportPreview(\\'matrix\\')"><i class="bi bi-grid-3x3 me-1"></i>Xem Ma trận</button>' +
                    '<button type="button" class="btn btn-primary" onclick="switchExportPreview(\\'specification\\')"><i class="bi bi-list-check me-1"></i>Xem Bản đặc tả</button>' +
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
                const text = inp.value || '0';
                inp.parentNode.replaceChild(document.createTextNode(text), inp);
            });
            clone.querySelectorAll('button').forEach(b => b.remove());
            matrixInner = clone.outerHTML;
        } else {
            matrixInner = '<p class="text-muted text-center py-4">Chưa có dữ liệu ma trận đề.</p>';
        }

        content.innerHTML = 
            '<div class="mb-3 d-flex justify-content-between align-items-center no-print">' +
                '<div class="btn-group btn-group-sm">' +
                    '<button type="button" class="btn btn-primary" onclick="switchExportPreview(\\'matrix\\')"><i class="bi bi-grid-3x3 me-1"></i>Xem Ma trận</button>' +
                    '<button type="button" class="btn btn-outline-primary" onclick="switchExportPreview(\\'specification\\')"><i class="bi bi-list-check me-1"></i>Xem Bản đặc tả</button>' +
                '</div>' +
                '<small class="text-muted">Đang xem: Ma trận đề kiểm tra</small>' +
            '</div>' +
            '<div class="table-responsive">' + matrixInner + '</div>';
    }
}
`;

// Replace updateExportPreview
const updatedPreviewWrapper = `
function updateExportPreview() {
    const info = appState.generalInfo;
    document.getElementById('exportSo').textContent = info.soDucdao || 'Sở GD&ĐT ...';
    document.getElementById('exportTruong').textContent = info.truong || 'Trường THPT ...';
    const titlePrefix = currentExportPreviewTab === 'specification' ? 'BẢN ĐẶC TẢ ' : 'MA TRẬN ';
    document.getElementById('exportTitle').textContent = info.kyKiemTra ? titlePrefix + info.kyKiemTra.toUpperCase() : titlePrefix + 'ĐỀ KIỂM TRA GIỮA KỲ I';
    document.getElementById('exportSubtitle').innerHTML = 'MÔN: ' + (info.monHoc || 'TIN HỌC').toUpperCase() + ' - LỚP ' + (info.khoiLop || '10') + '<br>Năm học: ' + (info.namHoc || '2024 - 2025') + '<br>Thời gian làm bài: ' + (info.thoiGian || '45') + ' phút';
    document.getElementById('exportTeacher').textContent = info.tenGiaoVien || '...';
    const exportSignature = document.getElementById('exportSignature');
    if (exportSignature) {
        if (info.signatureData) {
            exportSignature.src = info.signatureData;
            exportSignature.style.display = 'block';
        } else {
            exportSignature.removeAttribute('src');
            exportSignature.style.display = 'none';
        }
    }
    const today = new Date();
    document.getElementById('exportDate').textContent = 'Ngày ' + today.getDate() + ' tháng ' + (today.getMonth() + 1) + ' năm ' + today.getFullYear();
    renderExportPreviewContent(currentExportPreviewTab);
}
` + previewFunctions;

code = code.replace(/function updateExportPreview\(\)\s*\{[\s\S]*?document\.getElementById\('exportDate'\)\.textContent\s*=\s*[^;]+;\s*\}/, updatedPreviewWrapper);

if (!code.includes('window.switchExportPreview = switchExportPreview;')) {
    code = code.replace('window.saveSpecification = saveSpecification;', 'window.saveSpecification = saveSpecification;\nwindow.switchExportPreview = switchExportPreview;\nwindow.renderExportPreviewContent = renderExportPreviewContent;');
}

fs.writeFileSync('src/cv7991App.js', code);
console.log('Successfully injected preview functions into cv7991App.js');
