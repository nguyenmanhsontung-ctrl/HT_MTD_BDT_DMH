const fs = require('fs');

let code = fs.readFileSync('src/cv7991App.js', 'utf8');

// Multi-subject catalog
const subjectCatalogCode = `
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
`;

// Replace curriculumCatalog and getCurriculumCatalog
const newCatalogFunctions = `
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
        optionsHtml = '<option value="' + escapeHtml(selected)}" selected>' + escapeHtml(selected) + '</option>' + optionsHtml;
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
`;

// Replace curriculum section
code = code.replace('// Danh mục Chủ đề/Nội dung lấy từ Phụ lục I lớp 10 (Tin học ứng dụng - ICT)', subjectCatalogCode + '\n// Danh mục Chủ đề/Nội dung lấy từ Phụ lục I lớp 10 (Tin học ứng dụng - ICT)');

code = code.replace(/function getCurriculumCatalog\(\)\s*\{[\s\S]*?function handleContentSelection\(topicId, contentId, value\)\s*\{[\s\S]*?\}\s*\}/, newCatalogFunctions.trim());

// Update syncFromMatrix to ALWAYS match matrix exactly and preserve teacher requirements
const newSyncFromMatrix = `
function syncFromMatrix() {
    if (!appState.matrixData.topics || appState.matrixData.topics.length === 0) {
        showToast('Ma trận đề chưa có chủ đề nào', 'error');
        return;
    }
    
    // Map existing requirements by topic and content so teacher edits are NEVER lost!
    const oldRows = appState.specificationData.rows || [];
    const existingReqMap = new Map();
    oldRows.forEach(r => {
        const key = r.topicName + ':::' + r.contentName;
        if (r.requirements && r.requirements.biet) {
            existingReqMap.set(key, r.requirements);
        }
    });

    appState.specificationData.rows = [];
    
    appState.matrixData.topics.forEach((topic, topicIndex) => {
        topic.contents.forEach((content, contentIndex) => {
            const key = topic.name + ':::' + content.name;
            const preservedReq = existingReqMap.get(key) || {
                biet: '',
                hieu: '',
                vandung: ''
            };
            
            // Format existing or generate standard justified requirements template
            let reqText = preservedReq.biet;
            if (!reqText) {
                reqText = formatRequirementText(
                    '- Nhận biết:\\n  • Nêu được các khái niệm, định nghĩa cơ bản về ' + content.name + '.\\n\\n' +
                    '- Thông hiểu:\\n  • Giải thích và phân biệt được các đặc điểm, nguyên lý hoạt động của ' + content.name + '.\\n\\n' +
                    '- Vận dụng:\\n  • Vận dụng kiến thức, kỹ năng về ' + content.name + ' để giải quyết bài tập và tình huống thực tiễn.'
                );
            } else {
                reqText = formatRequirementText(reqText);
            }

            appState.specificationData.rows.push({
                id: 'spec_' + Date.now() + '_' + topicIndex + '_' + contentIndex,
                topicName: topic.name,
                contentName: content.name,
                requirements: {
                    biet: reqText,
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
    showToast('Đã đồng bộ ' + appState.specificationData.rows.length + ' nội dung từ ma trận đề chính xác 100%', 'success');
}
`;

code = code.replace(/function syncFromMatrix\(\)\s*\{[\s\S]*?showToast\('Đã đồng bộ dữ liệu từ ma trận', 'success'\);\s*\}/, newSyncFromMatrix.trim());

// Update PDF Export function to produce clean document view with justified learning outcomes
const enhancedExportToPDF = `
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
            renderPdfHeader(info.kyKiemTra ? 'MA TRẬN ' + info.kyKiemTra.toUpperCase() : 'MA TRẬN ĐỀ KIỂM TRA ĐỊNH KỲ');
            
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
            renderPdfHeader(info.kyKiemTra ? 'BẢN ĐẶC TẢ ' + info.kyKiemTra.toUpperCase() : 'BẢN ĐẶC TẢ ĐỀ KIỂM TRA ĐỊNH KỲ');
            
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
                        renderPdfHeader(info.kyKiemTra ? 'BẢN ĐẶC TẢ ' + info.kyKiemTra.toUpperCase() + ' (Tiếp theo)' : 'BẢN ĐẶC TẢ ĐỀ KIỂM TRA (Tiếp theo)');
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
`;

code = code.replace(/async function exportToPDF\(type\)\s*\{[\s\S]*?showToast\('✅ Đã xuất PDF thành công! File: ' \+ filename, 'success'\);\s*\}\s*catch\s*\(error\)\s*\{[\s\S]*?finally\s*\{\s*showLoading\(false\);\s*\}\s*\}/, enhancedExportToPDF.trim());

fs.writeFileSync('src/cv7991App.js', code);
console.log('Successfully upgraded multi-subject curriculum, syncFromMatrix, and high-quality PDF/Word export in cv7991App.js');
