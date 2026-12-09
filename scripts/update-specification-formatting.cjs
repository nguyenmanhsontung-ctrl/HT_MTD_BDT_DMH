const fs = require('fs');

let code = fs.readFileSync('src/cv7991App.js', 'utf8');

// 1. Helper functions for requirement formatting
const helpers = `
function formatRequirementText(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const lines = raw.split(/\\r?\\n/);
    const result = [];

    for (let line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
            if (result.length > 0 && result[result.length - 1] !== '') {
                result.push('');
            }
            continue;
        }

        // Check level headers
        const headerMatch = trimmed.match(/^(?:-\\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu)\\s*:?\\s*$/i);
        if (headerMatch) {
            const term = headerMatch[1].toLowerCase();
            let label = '- Nhận biết:';
            if (term.includes('thông hiểu') || term === 'hiểu') label = '- Thông hiểu:';
            else if (term.includes('vận dụng cao')) label = '- Vận dụng cao:';
            else if (term.includes('vận dụng')) label = '- Vận dụng:';

            if (result.length > 0 && result[result.length - 1] !== '') {
                result.push('');
            }
            result.push(label);
        } else if (/^[•\\-+*]\\s*/.test(trimmed)) {
            const cleanItem = trimmed.replace(/^[•\\-+*]\\s*/, '');
            result.push('  • ' + cleanItem);
        } else {
            result.push(trimmed);
        }
    }

    return result.join('\\n');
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
    const lines = text.split(/\\r?\\n/);
    return lines.map(line => {
        const trimmed = line.trim();
        if (!trimmed) return '<div style="height: 6px;"></div>';
        if (/^(?:-\\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu):/i.test(trimmed)) {
            return '<div style="font-weight: 700; color: #1e3a8a; margin-top: 6px; margin-bottom: 2px; text-align: left;">' + escapeHtml(trimmed) + '</div>';
        }
        if (/^[•\\-+*]/.test(trimmed)) {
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
`;

// Insert helpers before SPECIFICATION BUILDER MODULE
code = code.replace('// ==================== SPECIFICATION BUILDER MODULE ====================', helpers + '\n// ==================== SPECIFICATION BUILDER MODULE ====================');

// 2. Replace renderSpecification
const newRenderSpec = `function renderSpecification() {
            const tbody = document.getElementById('specBody');
            if (!tbody) return;
            tbody.innerHTML = '';
            
            appState.specificationData.rows.forEach((row, index) => {
                const tr = document.createElement('tr');
                
                let requirementsDisplay = row.requirements.biet || '';
                let aiLabel = '';
                if (row.generatedFromMaterials) {
                    aiLabel = '<span class="badge bg-warning text-dark mb-1 d-inline-block" style="font-size: 0.72rem;"><i class="bi bi-lightning-fill me-1"></i>AI tạo từ tài liệu</span>';
                }
                
                tr.innerHTML = \`
                    <td style="text-align: center; vertical-align: middle; font-weight: 600;">\${index + 1}</td>
                    <td>
                        <input type="text" class="form-control form-control-sm" value="\${escapeHtml(row.topicName)}" 
                               onchange="updateSpecField('\${row.id}', 'topicName', this.value)">
                    </td>
                    <td>
                        <input type="text" class="form-control form-control-sm" value="\${escapeHtml(row.contentName)}" 
                               onchange="updateSpecField('\${row.id}', 'contentName', this.value)">
                    </td>
                    <td class="requirement-cell" style="min-width: 340px; text-align: justify; text-justify: inter-word;">
                        <div style="position: relative;">
                            \${aiLabel}
                            <textarea class="spec-requirement-textarea" 
                                      placeholder="- Nhận biết:&#10;  • ...&#10;&#10;- Thông hiểu:&#10;  • ...&#10;&#10;- Vận dụng:&#10;  • ..." 
                                      style="text-align: justify; text-justify: inter-word; line-height: 1.5; white-space: pre-wrap;"
                                      onchange="updateSpecRequirement('\${row.id}', this.value)">\${requirementsDisplay}</textarea>
                            <div class="d-flex justify-content-between align-items-center mt-1">
                                <button type="button" class="btn btn-sm btn-outline-info" onclick="generateRequirementsFromMaterials('\${row.id}')" title="AI sinh từ tài liệu">
                                    <i class="bi bi-lightning-fill me-1"></i>AI
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-secondary" onclick="formatRowRequirement('\${row.id}')" title="Chuẩn hóa xuống dòng và căn chỉnh đều hai lề">
                                    <i class="bi bi-text-paragraph me-1"></i>Chuẩn hóa
                                </button>
                            </div>
                        </div>
                    </td>
                    <td><input type="number" min="0" value="\${row.values.mc1}" onchange="updateSpecValue('\${row.id}', 'mc1', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.mc2}" onchange="updateSpecValue('\${row.id}', 'mc2', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.mc3}" onchange="updateSpecValue('\${row.id}', 'mc3', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.tf1}" onchange="updateSpecValue('\${row.id}', 'tf1', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.tf2}" onchange="updateSpecValue('\${row.id}', 'tf2', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.tf3}" onchange="updateSpecValue('\${row.id}', 'tf3', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.sa1}" onchange="updateSpecValue('\${row.id}', 'sa1', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.sa2}" onchange="updateSpecValue('\${row.id}', 'sa2', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.sa3}" onchange="updateSpecValue('\${row.id}', 'sa3', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.e1}" onchange="updateSpecValue('\${row.id}', 'e1', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.e2}" onchange="updateSpecValue('\${row.id}', 'e2', this.value)"></td>
                    <td><input type="number" min="0" value="\${row.values.e3}" onchange="updateSpecValue('\${row.id}', 'e3', this.value)"></td>
                \`;
                tbody.appendChild(tr);
            });
        }`;

code = code.replace(/function renderSpecification\(\)\s*\{[\s\S]*?tbody\.appendChild\(tr\);\s*\}\);\s*\}/, newRenderSpec);

// 3. Update generateRequirementsFromMaterials to use official terms
code = code.replace(
    /row\.requirements\.biet\s*=\s*`BIẾT:[\s\S]*?appropriate\.`\};/i,
    `row.requirements.biet = formatRequirementText(\`- Nhận biết:\\n\${pick(0, 'Nêu được các khái niệm, định nghĩa và thuật ngữ cốt lõi về ' + row.contentName + '.')}\\n\\n- Thông hiểu:\\n\${pick(3, 'Giải thích và phân biệt được các đặc điểm, nguyên lý hoạt động của ' + row.contentName + '.')}\\n\\n- Vận dụng:\\n\${pick(6, 'Vận dụng kiến thức, kỹ năng về ' + row.contentName + ' để giải quyết bài tập và tình huống thực tiễn phù hợp.')}\`);`
);

// 4. Update Word export table creation to properly format justified requirements
const wordSpecTableLogic = `
                // Helper function to create table from data with cell-specific alignment & multi-line paragraphs
                function createTable(data, isSpecTable = false) {
                    const rows = data.map((rowData, rowIndex) => {
                        const isHeader = rowIndex === 0;
                        const cells = rowData.map((cellData, colIndex) => {
                            let paragraphs = [];
                            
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
                                const lines = rawReq.split(/\\r?\\n/);
                                
                                for (let line of lines) {
                                    const trimmed = line.trim();
                                    if (!trimmed) {
                                        paragraphs.push(new docx.Paragraph({ text: '', spacing: { after: 60 } }));
                                        continue;
                                    }
                                    
                                    const isLevelHeader = /^(?:-\\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu):/i.test(trimmed);
                                    if (isLevelHeader) {
                                        paragraphs.push(new docx.Paragraph({
                                            text: trimmed,
                                            size: 20,
                                            bold: true,
                                            alignment: docx.AlignmentType.LEFT,
                                            spacing: { before: 100, after: 40 }
                                        }));
                                    } else if (/^[•\\-+*]/.test(trimmed)) {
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
                            } else if (colIndex === 1 || colIndex === 2) {
                                // Chủ đề hoặc Nội dung: Canh trái
                                paragraphs = [new docx.Paragraph({
                                    text: String(cellData || ''),
                                    size: 20,
                                    alignment: docx.AlignmentType.LEFT
                                })];
                            } else {
                                // TT và các cột số câu: Canh giữa
                                paragraphs = [new docx.Paragraph({
                                    text: String(cellData || ''),
                                    size: 20,
                                    alignment: docx.AlignmentType.CENTER
                                })];
                            }

                            const cellOptions = {
                                children: paragraphs,
                                cells: paragraphs,
                                shading: { fill: isHeader || cellData === 'TT' || cellData === 'Tổng' ? 'E8EDF5' : 'FFFFFF' }
                            };
                            
                            if (isSpecTable && colIndex === 3) {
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
`;

// Replace createTable inside exportToWord
code = code.replace(
    /\/\/ Helper function to create table from data[\s\S]*?return new docx\.Table\(\{\s*rows:\s*rows,\s*width:\s*\{\s*size:\s*100,\s*type:\s*docx\.WidthType\.PERCENTAGE\s*\}\s*\}\);\s*\}/,
    wordSpecTableLogic.trim()
);

// In exportToWord, update the call for specification: docSections.push(createTable(specTableData, true));
code = code.replace('docSections.push(createTable(specTableData));', 'docSections.push(createTable(specTableData, true));');

// 5. Update PDF and Print document to replace textarea with formatted, justified HTML
const pdfSpecClean = `
                    try {
                        const specTable = document.getElementById('specTable').cloneNode(true);
                        specTable.querySelectorAll('textarea').forEach(textarea => {
                            const formattedDiv = document.createElement('div');
                            formattedDiv.style.textAlign = 'justify';
                            formattedDiv.style.textJustify = 'inter-word';
                            formattedDiv.style.whiteSpace = 'pre-wrap';
                            formattedDiv.style.lineHeight = '1.45';
                            formattedDiv.style.fontSize = '8.5pt';
                            formattedDiv.style.padding = '4px 6px';
                            formattedDiv.innerHTML = formatRequirementHtml(textarea.value);
                            textarea.parentNode.replaceChild(formattedDiv, textarea);
                        });
                        specTable.querySelectorAll('input').forEach(input => {
                            const text = document.createTextNode(input.value);
                            input.parentNode.replaceChild(text, input);
                        });
                        specTable.querySelectorAll('button, .badge').forEach(el => el.remove());

                        const canvas2 = await html2canvas(specTable, { scale: 2, logging: false, allowTaint: true, useCORS: true });
`;

code = code.replace(/try\s*\{\s*const specTable = document\.getElementById\('specTable'\)\.cloneNode\(true\);[\s\S]*?const canvas2 = await html2canvas\(specTable, \{ scale: 2, logging: false, allowTaint: true, useCORS: true \}\);/, pdfSpecClean.trim());

// Update printDocument to preserve line breaks and justification
const printClean = `
            tableClone.querySelectorAll('textarea').forEach(textarea => {
                const formattedDiv = document.createElement('div');
                formattedDiv.style.textAlign = 'justify';
                formattedDiv.style.textJustify = 'inter-word';
                formattedDiv.style.whiteSpace = 'pre-wrap';
                formattedDiv.style.lineHeight = '1.45';
                formattedDiv.style.padding = '4px 6px';
                formattedDiv.innerHTML = formatRequirementHtml(textarea.value);
                textarea.parentNode.replaceChild(formattedDiv, textarea);
            });
`;

code = code.replace(/tableClone\.querySelectorAll\('textarea'\)\.forEach\(textarea => \{[\s\S]*?textarea\.parentNode\.replaceChild\(text, textarea\);\s*\}\);/, printClean.trim());

// 6. Expose new functions on window
code = code.replace('window.saveSpecification = saveSpecification;', `window.saveSpecification = saveSpecification;
window.formatRequirementText = formatRequirementText;
window.formatRequirementHtml = formatRequirementHtml;
window.formatRowRequirement = formatRowRequirement;
window.formatAllRequirements = formatAllRequirements;`);

fs.writeFileSync('src/cv7991App.js', code);
console.log('Successfully updated src/cv7991App.js with standardized justification and formatting!');
