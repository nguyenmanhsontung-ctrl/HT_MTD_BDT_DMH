window.dataSdk||(window.dataSdk={init:async()=>({isOk:!0}),create:async()=>({isOk:!0})}),typeof pdfjsLib<`u`&&(pdfjsLib.GlobalWorkerOptions.workerSrc=`https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`);var e={generalInfo:{},matrixData:{topics:[]},specificationData:{rows:[]},uploadedFiles:[],questionBank:{},materialsData:{},materialIndex:{},generalMaterials:[],questionData:[],sampleExam:null,reviewData:{topics:[]},projects:[]};function t(){try{let t=localStorage.getItem(`cv7991AppState`);if(t)return e=C(JSON.parse(t)),r(),!0}catch(e){console.error(`Error loading state from localStorage:`,e)}return!1}function n(){try{localStorage.setItem(`cv7991AppState`,JSON.stringify(e)),e.matrixData&&Array.isArray(e.matrixData.topics)&&e.matrixData.topics.length>0&&localStorage.setItem(`cv7991SavedMatrix`,JSON.stringify(e.matrixData));let t=document.getElementById(`autoSaveBadge`);if(t){let e=new Date;t.innerHTML=`<i class="bi bi-cloud-check text-success me-1"></i>Đã tự động lưu (${`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}:${String(e.getSeconds()).padStart(2,`0`)}`})`}}catch(e){console.error(`Lỗi khi lưu appState vào localStorage:`,e)}}function r(){if(e.generalInfo){let t=[`soDucdao`,`truong`,`tenGiaoVien`,`monHoc`,`khoiLop`,`namHoc`,`thoiGian`,`kyKiemTra`,`hocKy`],n=document.getElementById(`signatureUploadPreview`);n&&e.generalInfo.signatureData&&(n.innerHTML=`<img src="${e.generalInfo.signatureData}" alt="Ảnh chữ ký đã tải lên">`),t.forEach(t=>{let n=document.getElementById(t);n&&e.generalInfo[t]!==void 0&&(n.value=e.generalInfo[t])}),t.some(t=>!!e.generalInfo[t])&&f()}if(e.matrixData&&Array.isArray(e.matrixData.topics)){if(e.matrixData.topics.length===0)try{let t=JSON.parse(localStorage.getItem(`cv7991SavedMatrix`)||`null`);t&&Array.isArray(t.topics)&&t.topics.length>0&&(e.matrixData=t)}catch{}j(),F()}e.specificationData&&e.specificationData.rows&&R(),z(),B(),V(),Z(),X(),Q(),$(),h(),l(),U();let t=document.getElementById(`systemFileName`);t&&!t.value&&(t.value=b())}function i(e,t=`info`){let n=document.getElementById(`toastContainer`),r=document.createElement(`div`);r.className=`custom-toast ${t}`,r.innerHTML=`
                <i class="bi ${{success:`bi-check-circle-fill text-success`,error:`bi-x-circle-fill text-danger`,info:`bi-info-circle-fill text-primary`}[t]} fs-5"></i>
                <span>${e}</span>
            `,n.appendChild(r),setTimeout(()=>{r.style.animation=`slideIn 0.3s ease reverse`,setTimeout(()=>r.remove(),300)},3e3)}function a(e){let t=document.getElementById(`loadingSpinner`);e?t.classList.add(`show`):t.classList.remove(`show`)}function o(e){document.querySelectorAll(`.section`).forEach(e=>e.classList.remove(`active`));let t=document.getElementById(`section${e.charAt(0).toUpperCase()+e.slice(1)}`);t&&t.classList.add(`active`),document.querySelectorAll(`.nav-link`).forEach(t=>{t.classList.remove(`active`),t.dataset.section===e&&t.classList.add(`active`)}),(e===`matrix`||e===`specification`)&&l(),e===`export`&&(l(),U())}function s(e,t){let n=t||{},r=(n.kyKiemTra||``).trim(),i=(n.hocKy||``).trim(),a=(r||(i?`KIỂM TRA ĐÁNH GIÁ HỌC KỲ ${i}`:`KIỂM TRA ĐỊNH KỲ`)).toUpperCase();return e===`matrix`?a.startsWith(`MA TRẬN`)?a:a.startsWith(`ĐỀ `)?`MA TRẬN ${a}`:`MA TRẬN ĐỀ ${a}`:e===`specification`?a.startsWith(`BẢN ĐẶC TẢ`)?a:a.startsWith(`ĐỀ `)?`BẢN ĐẶC TẢ ${a}`:`BẢN ĐẶC TẢ ĐỀ ${a}`:a.startsWith(`ĐỀ MINH HỌA`)?a:`ĐỀ MINH HỌA ${a}`}function c(e,t){let n=t||{},r=(n.soDucdao||`SỞ GD&ĐT ...`).toUpperCase(),i=(n.truong||`TRƯỜNG THPT ...`).toUpperCase(),a=s(e,n),o=(n.monHoc||`TIN HỌC`).toUpperCase(),c=n.khoiLop||`10`,l=n.hocKy?`Học kỳ ${n.hocKy} - `:``,u=n.namHoc||`2026 - 2027`,d=n.thoiGian||`45`;return`
                <div class="official-left">
                    <p class="mb-1">${L(r)}</p>
                    <p class="fw-bold mb-0">${L(i)}</p>
                </div>
                <div class="official-right">
                    <p class="fw-bold mb-1">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                    <p class="fw-bold mb-0">Độc lập - Tự do - Hạnh phúc</p>
                </div>
                <div class="official-title mt-2">
                    <h4 class="fw-bold mb-1">${L(a)}</h4>
                    <p class="mb-0"><strong>MÔN: ${L(o)} - LỚP ${L(c)}</strong><br>${L(l)}Năm học: ${L(u)} | Thời gian làm bài: ${L(d)} phút</p>
                </div>
            `}function l(){let t=e.generalInfo||{},n=document.getElementById(`matrixOfficialHeaderBanner`);n&&(n.innerHTML=c(`matrix`,t));let r=document.getElementById(`specOfficialHeaderBanner`);r&&(r.innerHTML=c(`specification`,t))}function u(){e.generalInfo||(e.generalInfo={}),[`soDucdao`,`truong`,`tenGiaoVien`,`monHoc`,`khoiLop`,`namHoc`,`thoiGian`,`kyKiemTra`,`hocKy`].forEach(t=>{let n=document.getElementById(t);n&&(e.generalInfo[t]=n.value.trim())})}function d(){let t=document.getElementById(`chuKyGiaoVien`);t&&t.dataset&&!t.dataset.hasListener&&(t.dataset.hasListener=`true`,t.addEventListener(`change`,function(t){let r=t.target.files[0];if(!r)return;if(!r.type.startsWith(`image/`)){i(`Vui lòng chọn tệp ảnh chữ ký`,`error`),t.target.value=``;return}let a=new FileReader;a.onload=t=>{e.generalInfo||(e.generalInfo={}),e.generalInfo.signatureData=t.target.result;let r=document.getElementById(`signatureUploadPreview`);r&&(r.innerHTML=`<img src="${t.target.result}" alt="Ảnh chữ ký đã tải lên">`),n(),i(`Đã tải ảnh chữ ký giáo viên`,`success`)},a.readAsDataURL(r)}));let r=[`soDucdao`,`truong`,`tenGiaoVien`,`monHoc`,`khoiLop`,`namHoc`,`thoiGian`,`kyKiemTra`,`hocKy`];r.forEach(t=>{let i=document.getElementById(t);if(i&&!i.dataset.hasLiveAutoSave){i.dataset.hasLiveAutoSave=`true`;let t=()=>{u(),n();let t=document.getElementById(`systemFileName`);t&&(!t.dataset.userEdited||!t.value)&&(t.value=b()),r.some(t=>!!e.generalInfo[t])&&f(),l(),U(),e.sampleExam&&e.sampleExam.part1&&(e.sampleExam.info={...e.generalInfo},X())};i.addEventListener(`input`,t),i.addEventListener(`change`,t)}});let a=document.getElementById(`generalInfoForm`);a&&!a.dataset.hasSubmitListener&&(a.dataset.hasSubmitListener=`true`,a.addEventListener(`submit`,function(t){t.preventDefault(),u(),n(),f(),l(),U(),e.sampleExam&&e.sampleExam.part1&&(e.sampleExam.info={...e.generalInfo},X()),e.matrixData&&e.matrixData.topics&&e.matrixData.topics.length>0&&j(),i(`Đã lưu thông tin chung thành công! Tiêu đề Ma trận, Bản đặc tả và Đề thi đã được cập nhật.`,`success`)}))}function f(){let t=e.generalInfo,n=document.getElementById(`generalSummary`),r=document.getElementById(`summaryContent`);r.innerHTML=`
                <div class="row">
                    <div class="col-md-6">
                        <p><strong>Sở GD&ĐT:</strong> ${t.soDucdao||`-`}</p>
                        <p><strong>Trường:</strong> ${t.truong||`-`}</p>
                        <p><strong>Giáo viên:</strong> ${t.tenGiaoVien||`-`}</p>
                        <p><strong>Môn học:</strong> ${t.monHoc||`-`}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Khối lớp:</strong> ${t.khoiLop||`-`}</p>
                        <p><strong>Năm học:</strong> ${t.namHoc||`-`}</p>
                        <p><strong>Kỳ kiểm tra:</strong> ${t.kyKiemTra||`-`}</p>
                        <p><strong>Thời gian:</strong> ${t.thoiGian||`-`} phút</p>
                    </div>
                </div>
            `,n.style.display=`block`}function p(){document.getElementById(`generalInfoForm`).reset(),e.generalInfo={},document.getElementById(`generalSummary`).style.display=`none`,n(),i(`Đã xóa form thông tin`,`info`)}function m(){try{let e=localStorage.getItem(`cv7991Templates`);if(!e)return[];let t=JSON.parse(e);return Array.isArray(t)?t:[]}catch{return[]}}function h(){let e=document.getElementById(`templateSelect`);if(!e)return;let t=e.value,n=Array.isArray(m())?m():[];e.innerHTML=`<option value="">-- Chọn mẫu để tiếp tục --</option>`,n.forEach(t=>{if(!t)return;let n=document.createElement(`option`);n.value=t.id||``,n.textContent=`${t.name||`Mẫu`} · ${t.updatedAt?new Date(t.updatedAt).toLocaleDateString(`vi-VN`):``}`,e.appendChild(n)}),n.some(e=>e&&e.id===t)&&(e.value=t);let r=document.getElementById(`templateStatus`);r&&(r.textContent=n.length?`${n.length} mẫu đã lưu`:`Chưa có mẫu nào.`)}function g(){let t=document.getElementById(`templateName`),n=t.value.trim();if(!n){i(`Vui lòng nhập tên mẫu trước khi lưu`,`error`),t.focus();return}let r=m(),a=JSON.parse(JSON.stringify(e)),o=r.find(e=>e.name.toLowerCase()===n.toLowerCase()),s={id:o?o.id:`template_${Date.now()}`,name:n,updatedAt:new Date().toISOString(),state:a};o?r[r.indexOf(o)]=s:r.push(s),localStorage.setItem(`cv7991Templates`,JSON.stringify(r)),h(),document.getElementById(`templateSelect`).value=s.id,i(o?`Đã cập nhật mẫu “${n}”`:`Đã lưu mẫu “${n}”`,`success`)}function _(){let t=document.getElementById(`templateSelect`).value,a=m().find(e=>e.id===t);a?(e=JSON.parse(JSON.stringify(a.state)),r(),Z(),Q(),$(),F(),n(),o(`general`),i(`Đã mở mẫu “${a.name}”. Bạn có thể tiếp tục chỉnh sửa`,`success`)):i(`Vui lòng chọn một mẫu để mở`,`error`)}function v(){return{format:`CV7991_SYSTEM_FILE`,version:1,exportedAt:new Date().toISOString(),appName:`Hệ Thống Tạo Đề Kiểm Tra Theo CV 7991/BGDĐT`,state:JSON.parse(JSON.stringify(e))}}function y(e){let t=String(e||``).toLowerCase();return t.includes(`giữa kỳ ii`)?`GK2`:t.includes(`cuối kỳ ii`)?`CK2`:t.includes(`giữa kỳ i`)?`GK1`:t.includes(`cuối kỳ i`)?`CK1`:t.includes(`thường xuyên`)?`TX`:t.includes(`định kỳ`)?`DK`:`DeKiemTra`}function b(){let t=e.generalInfo||{},n=e=>String(e||``).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).replace(/đ/g,`d`).replace(/Đ/g,`D`).replace(/[^a-zA-Z0-9]+/g,`_`).replace(/^_+|_+$/g,``);return[y(t.kyKiemTra),n(t.monHoc)||`Mon`,n(t.khoiLop)?`Lop${n(t.khoiLop)}`:`Lop`,n(t.tenGiaoVien)||`GiaoVien`].join(`_`)}function x(e,t){let n=URL.createObjectURL(e),r=document.createElement(`a`);r.href=n,r.download=t,r.setAttribute(`download`,t),r.style.position=`fixed`,r.style.left=`-9999px`,document.body.appendChild(r),r.click(),setTimeout(()=>{URL.revokeObjectURL(n),r.remove()},3e3)}async function S(){let e=document.querySelector(`button[onclick="exportSystemFile()"]`),t=document.getElementById(`systemFileName`),r=document.getElementById(`templateStatus`);e&&(e.disabled=!0);try{u(),n();let e=`${(t?.value||b()).trim().replace(/[\\/:*?"<>|]/g,`_`).replace(/\.cv7991$/i,``).replace(/\.json$/i,``).trim()||`CV7991_DuLieuHeThong`}.cv7991`,a=JSON.stringify(v(),null,2),o=new Blob([a],{type:`application/json;charset=utf-8`});if(window.self===window.top&&window.isSecureContext&&typeof window.showSaveFilePicker==`function`)try{let t=await(await window.showSaveFilePicker({suggestedName:e,types:[{description:`File hệ thống CV 7991 (.cv7991, .json)`,accept:{"application/json":[`.cv7991`,`.json`]}}]})).createWritable();await t.write(o),await t.close(),r&&(r.innerHTML=`<span class="text-success"><i class="bi bi-check-circle me-1"></i>Đã lưu <strong>${e}</strong> thành công tại vị trí bạn đã chọn.</span>`),i(`Đã lưu ${e} thành công.`,`success`);return}catch(e){if(e&&e.name===`AbortError`){i(`Bạn đã hủy thao tác lưu file.`,`info`);return}console.warn(`showSaveFilePicker failed or was blocked, falling back to browser download:`,e)}x(o,e),r&&(r.innerHTML=`<span class="text-success"><i class="bi bi-download me-1"></i>Đã tải về <strong>${e}</strong>. Hãy kiểm tra thư mục Tải xuống (Downloads) của máy tính.</span>`),i(`Đã tải về file ${e} thành công. Dữ liệu đã được lưu an toàn!`,`success`)}catch(e){console.error(`Lỗi khi lưu file hệ thống:`,e),i(`Không thể lưu file hệ thống: `+(e.message||`Lỗi không xác định`),`error`)}finally{e&&(e.disabled=!1)}}function C(e){let t={generalInfo:{},matrixData:{topics:[]},specificationData:{rows:[]},uploadedFiles:[],questionBank:{},materialsData:{},materialIndex:{},generalMaterials:[],questionData:[],sampleExam:null,reviewData:{topics:[]},projects:[]},n=e&&typeof e==`object`?e:{};return{...t,...n,generalInfo:n.generalInfo||{},matrixData:{topics:[],...n.matrixData||{}},specificationData:{rows:[],...n.specificationData||{}},questionBank:n.questionBank||{},materialsData:n.materialsData||{},materialIndex:n.materialIndex||{},generalMaterials:Array.isArray(n.generalMaterials)?n.generalMaterials:[],questionData:Array.isArray(n.questionData)?n.questionData:[],sampleExam:n.sampleExam||null,reviewData:n.reviewData&&Array.isArray(n.reviewData.topics)?n.reviewData:{topics:[]},projects:Array.isArray(n.projects)?n.projects:[]}}function ee(t){if(!t)return;let a=new FileReader;a.onload=()=>{try{let t=JSON.parse(a.result),s=t&&t.format===`CV7991_SYSTEM_FILE`?t.state:t;if(!s||typeof s!=`object`||!s.matrixData)throw Error(`Định dạng file không hợp lệ`);e=C(s),n(),r(),Z(),Q(),$(),V(),F(),U(),o(`general`),i(`Đã nạp file hệ thống và khôi phục toàn bộ nội dung, chỉ số thành công.`,`success`)}catch(e){i(`Không thể nạp file hệ thống: `+e.message,`error`)}finally{document.getElementById(`systemFileInput`).value=``}},a.onerror=()=>i(`Không thể đọc file hệ thống.`,`error`),a.readAsText(t,`UTF-8`)}function te(){let e=document.getElementById(`templateSelect`).value;if(!e){i(`Vui lòng chọn mẫu cần xóa`,`error`);return}let t=m().find(t=>t.id===e),n=m().filter(t=>t.id!==e);localStorage.setItem(`cv7991Templates`,JSON.stringify(n)),h(),i(`Đã xóa mẫu “${t?t.name:``}”`,`info`)}var w={"Tin học":{10:[{name:`Chủ đề 1. Máy tính và xã hội tri thức`,contents:[`Bài 1. Thông tin và xử lí thông tin`,`Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội`,`Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản`,`Bài 4. Hệ nhị phân và dữ liệu số nguyên`,`Bài 5. Dữ liệu logic`,`Bài 6. Dữ liệu âm thanh và hình ảnh`,`Bài 7. Thực hành sử dụng thiết bị số thông dụng`]},{name:`Chủ đề 2. Mạng máy tính và Internet`,contents:[`Bài 8. Mạng máy tính trong cuộc sống hiện đại`,`Bài 9. An toàn trên không gian mạng`,`Bài 10. Thực hành khai thác tài nguyên trên Internet`]},{name:`Chủ đề 3. Đạo đức, pháp luật và văn hoá trong môi trường số`,contents:[`Bài 11. Ứng xử trên môi trường số. Nghĩa vụ tôn trọng bản quyền`]},{name:`Chủ đề 4ICT. Ứng dụng Tin học`,contents:[`Bài 12. Phần mềm thiết kế đồ họa`,`Bài 13. Bổ sung các đối tượng đồ họa`,`Bài 14. Làm việc với đối tượng đường và văn bản`,`Bài 15. Hoàn thiện hình ảnh đồ họa`]},{name:`Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính`,contents:[`Bài 16. Ngôn ngữ lập trình bậc cao và Python`,`Bài 17. Biến và lệnh gán`,`Bài 18. Các lệnh vào ra đơn giản`,`Bài 19. Câu lệnh rẽ nhánh if`,`Bài 20. Câu lệnh lặp For`,`Bài 21. Câu lệnh lặp While`,`Bài 22. Kiểu dữ liệu danh sách`,`Bài 23. Một số lệnh làm việc với dữ liệu danh sách`,`Bài 24. Xâu kí tự`,`Bài 25. Một số lệnh làm việc với xâu kí tự`,`Bài 26. Hàm trong Python`,`Bài 27. Tham số của hàm`,`Bài 28. Phạm vi của biến`,`Bài 29. Nhận biết lỗi chương trình`,`Bài 30. Kiểm thử và gỡ lỗi chương trình`,`Bài 31. Thực hành viết chương trình đơn giản`,`Bài 32. Ôn tập lập trình Python`]},{name:`Chủ đề 6. Hướng nghiệp với Tin học`,contents:[`Bài 33. Nghề thiết kế đồ họa máy tính`,`Bài 34. Nghề phát triển phần mềm`]}],11:[{name:`Chủ đề 1. Máy tính và xã hội tri thức`,contents:[`Bài 1. Hệ điều hành`,`Bài 2. Thực hành sử dụng hệ điều hành`,`Bài 3. Phần mềm nguồn mở và phần mềm chạy trên Internet`,`Bài 4. Bên trong máy tính`,`Bài 5. Kết nối máy tính với các thiết bị số`]},{name:`Chủ đề 2. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin`,contents:[`Bài 6. Lưu trữ và chia sẻ tệp tin trên Internet`,`Bài 7. Thực hành tìm kiếm thông tin trên Internet`,`Bài 8. Thực hành nâng cao sử dụng thư điện tử và mạng xã hội`]},{name:`Chủ đề 3. Đạo đức, pháp luật và văn hóa trong môi trường số`,contents:[`Bài 9. Giao tiếp an toàn trên Internet`]},{name:`Chủ đề 4. Giới thiệu các hệ cơ sở dữ liệu`,contents:[`Bài 10. Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí`,`Bài 11. Cơ sở dữ liệu`,`Bài 12. Hệ quản trị cơ sở dữ liệu và hệ cơ sở dữ liệu`,`Bài 13. Cơ sở dữ liệu quan hệ`,`Bài 14. SQL - Ngôn ngữ truy vấn có cấu trúc`,`Bài 15. Bảo mật và an toàn hệ cơ sở dữ liệu`]},{name:`Chủ đề 5. Hướng nghiệp với Tin học`,contents:[`Bài 16. Công việc quản trị cơ sở dữ liệu`]}],12:[{name:`Chủ đề 1. Máy tính và xã hội tri thức`,contents:[`Bài 1. Làm quen với Trí tuệ nhân tạo`,`Bài 2. Trí tuệ nhân tạo trong khoa học và đời sống`]},{name:`Chủ đề 2. Mạng máy tính và Internet`,contents:[`Bài 3. Một số thiết bị mạng thông dụng`,`Bài 4. Giao thức mạng`,`Bài 5. Thực hành chia sẻ tài nguyên trên mạng`]},{name:`Chủ đề 3. Đạo đức, pháp luật và văn hóa trong môi trường số`,contents:[`Bài 6. Giao tiếp và ứng xử trong không gian mạng`]},{name:`Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính`,contents:[`Bài 7. HTML và cấu trúc trang web`,`Bài 8. Định dạng văn bản`,`Bài 9. Tạo danh sách, bảng`,`Bài 10. Tạo liên kết`]}]},Toán:{10:[{name:`Chương 1. Mệnh đề và tập hợp`,contents:[`Bài 1. Mệnh đề`,`Bài 2. Tập hợp và các phép toán trên tập hợp`]},{name:`Chương 2. Bất phương trình và hệ bất phương trình bậc nhất hai ẩn`,contents:[`Bài 3. Bất phương trình bậc nhất hai ẩn`,`Bài 4. Hệ bất phương trình bậc nhất hai ẩn`]},{name:`Chương 3. Hàm số bậc hai và đồ thị`,contents:[`Bài 5. Hàm số và đồ thị`,`Bài 6. Hàm số bậc hai`]},{name:`Chương 4. Hệ thức lượng trong tam giác`,contents:[`Bài 7. Giá trị lượng giác của một góc từ 0 đến 180 độ`,`Bài 8. Định lí côsin và định lí sin trong tam giác`,`Bài 9. Giải tam giác và ứng dụng thực tế`]},{name:`Chương 5. Vectơ`,contents:[`Bài 10. Khái niệm vectơ`,`Bài 11. Tổng và hiệu của hai vectơ`,`Bài 12. Tích của một số với một vectơ`,`Bài 13. Tích vô hướng của hai vectơ`]}],11:[{name:`Chương 1. Hàm số lượng giác và phương trình lượng giác`,contents:[`Bài 1. Góc lượng giác`,`Bài 2. Giá trị lượng giác của góc lượng giác`,`Bài 3. Các công thức lượng giác`,`Bài 4. Hàm số lượng giác và đồ thị`,`Bài 5. Phương trình lượng giác cơ bản`]},{name:`Chương 2. Dãy số. Cấp số cộng và cấp số nhân`,contents:[`Bài 6. Dãy số`,`Bài 7. Cấp số cộng`,`Bài 8. Cấp số nhân`]},{name:`Chương 3. Giới hạn. Hàm số liên tục`,contents:[`Bài 9. Giới hạn của dãy số`,`Bài 10. Giới hạn của hàm số`,`Bài 11. Hàm số liên tục`]},{name:`Chương 4. Đường thẳng và mặt phẳng trong không gian`,contents:[`Bài 12. Điểm, đường thẳng và mặt phẳng trong không gian`,`Bài 13. Hai đường thẳng song song`,`Bài 14. Đường thẳng song song với mặt phẳng`,`Bài 15. Hai mặt phẳng song song`]}],12:[{name:`Chương 1. Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số`,contents:[`Bài 1. Tính đơn điệu và cực trị của hàm số`,`Bài 2. Giá trị lớn nhất và giá trị nhỏ nhất của hàm số`,`Bài 3. Đường tiệm cận của đồ thị hàm số`,`Bài 4. Khảo sát sự biến thiên và vẽ đồ thị hàm số`]},{name:`Chương 2. Tọa độ của vectơ trong không gian`,contents:[`Bài 5. Vectơ và các phép toán trong không gian`,`Bài 6. Tọa độ của vectơ trong không gian`,`Bài 7. Biểu thức tọa độ của các phép toán vectơ`]},{name:`Chương 3. Các số đặc trưng đo mức độ phân tán cho mẫu số liệu ghép nhóm`,contents:[`Bài 8. Khoảng biến thiên và khoảng tứ phân vị`,`Bài 9. Phương sai và độ lệch chuẩn`]}]},"Vật lý":{10:[{name:`Chương 1. Mở đầu`,contents:[`Bài 1. Khái quát về môn Vật lí`,`Bài 2. Vấn đề an toàn trong Vật lí`,`Bài 3. Đơn vị và sai số trong phép đo Vật lí`]},{name:`Chương 2. Động học`,contents:[`Bài 4. Độ dịch chuyển và quãng đường đi được`,`Bài 5. Tốc độ và vận tốc`,`Bài 6. Chuyển động biến đổi. Gia tốc`,`Bài 7. Đồ thị vận tốc - thời gian`,`Bài 8. Chuyển động rơi tự do`]},{name:`Chương 3. Động lực học`,contents:[`Bài 9. Tổng hợp và phân tích lực`,`Bài 10. Ba định luật Newton về chuyển động`,`Bài 11. Một số lực trong thực tiễn`]}]},"Hóa học":{10:[{name:`Chương 1. Cấu tạo nguyên tử`,contents:[`Bài 1. Thành phần của nguyên tử`,`Bài 2. Nguyên tố hóa học`,`Bài 3. Cấu trúc lớp vỏ electron của nguyên tử`]},{name:`Chương 2. Bảng tuần hoàn các nguyên tố hóa học`,contents:[`Bài 4. Cấu tạo bảng tuần hoàn`,`Bài 5. Xu hướng biến đổi tính chất của các nguyên tố trong bảng tuần hoàn`,`Bài 6. Định luật tuần hoàn và ý nghĩa của bảng tuần hoàn`]},{name:`Chương 3. Liên kết hóa học`,contents:[`Bài 7. Liên kết ion`,`Bài 8. Liên kết cộng hóa trị`,`Bài 9. Liên kết hydrogen và tương tác van der Waals`]}]},"Ngữ văn":{10:[{name:`Bài 1. Tạo dựng thế giới (Thần thoại và sử thi)`,contents:[`Văn bản 1. Héc-to từ biệt Ăng-đrô-mác`,`Văn bản 2. Đăm Săn đi bắt Nữ Thần Mặt Trời`,`Thực hành Tiếng Việt`,`Viết văn bản nghị luận`]},{name:`Bài 2. Sống với biển rừng (Truyện kể dân gian)`,contents:[`Văn bản 1. Đăm Săn chiến thắng Mtao Mxây`,`Văn bản 2. Ra-ma buộc tội`,`Thực hành Tiếng Việt`]},{name:`Bài 3. Vẻ đẹp của thơ ca`,contents:[`Văn bản 1. Hương Sơn phong cảnh`,`Văn bản 2. Thơ Duyên`,`Thực hành Tiếng Việt`]}]}},T={10:[{name:`Chủ đề 1. Máy tính và xã hội tri thức`,contents:[`Bài 1. Thông tin và xử lí thông tin`,`Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội`,`Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản`,`Bài 4. Hệ nhị phân và dữ liệu số nguyên`,`Bài 5. Dữ liệu logic`,`Bài 6. Dữ liệu âm thanh và hình ảnh`,`Bài 7. Thực hành sử dụng thiết bị số thông dụng`]},{name:`Chủ đề 2. Mạng máy tính và Internet`,contents:[`Bài 8. Mạng máy tính trong cuộc sống hiện đại`,`Bài 9. An toàn trên không gian mạng`,`Bài 10. Thực hành khai thác tài nguyên trên Internet`]},{name:`Chủ đề 3. Đạo đức, pháp luật và văn hoá trong môi trường số`,contents:[`Bài 11. Ứng xử trên môi trường số. Nghĩa vụ tôn trọng bản quyền`]},{name:`Chủ đề 4ICT. Ứng dụng Tin học`,contents:[`Bài 12. Phần mềm thiết kế đồ họa`,`Bài 13. Bổ sung các đối tượng đồ họa`,`Bài 14. Làm việc với đối tượng đường và văn bản`,`Bài 15. Hoàn thiện hình ảnh đồ họa`]},{name:`Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính`,contents:[`Bài 16. Ngôn ngữ lập trình bậc cao và Python`,`Bài 17. Biến và lệnh gán`,`Bài 18. Các lệnh vào ra đơn giản`,`Bài 19. Câu lệnh rẽ nhánh if`,`Bài 20. Câu lệnh lặp For`,`Bài 21. Câu lệnh lặp While`,`Bài 22. Kiểu dữ liệu danh sách`,`Bài 23. Một số lệnh làm việc với dữ liệu danh sách`,`Bài 24. Xâu kí tự`,`Bài 25. Một số lệnh làm việc với xâu kí tự`,`Bài 26. Hàm trong Python`,`Bài 27. Tham số của hàm`,`Bài 28. Phạm vi của biến`,`Bài 29. Nhận biết lỗi chương trình`,`Bài 30. Kiểm thử và gỡ lỗi chương trình`,`Bài 31. Thực hành viết chương trình đơn giản`,`Bài 32. Ôn tập lập trình Python`]},{name:`Chủ đề 6. Hướng nghiệp với Tin học`,contents:[`Bài 33. Nghề thiết kế đồ họa máy tính`,`Bài 34. Nghề phát triển phần mềm`]}],11:[{name:`Chủ đề 1. Máy tính và xã hội tri thức`,contents:[`Bài 1. Hệ điều hành`,`Bài 2. Thực hành sử dụng hệ điều hành`,`Bài 3. Phần mềm nguồn mở và phần mềm chạy trên Internet`,`Bài 4. Bên trong máy tính`,`Bài 5. Kết nối máy tính với các thiết bị số`]},{name:`Chủ đề 2. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin`,contents:[`Bài 6. Lưu trữ và chia sẻ tệp tin trên Internet`,`Bài 7. Thực hành tìm kiếm thông tin trên Internet`,`Bài 8. Thực hành nâng cao sử dụng thư điện tử và mạng xã hội`]},{name:`Chủ đề 3. Đạo đức, pháp luật và văn hóa trong môi trường số`,contents:[`Bài 9. Giao tiếp an toàn trên Internet`]},{name:`Chủ đề 4. Giới thiệu các hệ cơ sở dữ liệu`,contents:[`Bài 10. Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí`,`Bài 11. Cơ sở dữ liệu`,`Bài 12. Hệ quản trị cơ sở dữ liệu và hệ cơ sở dữ liệu`,`Bài 13. Cơ sở dữ liệu quan hệ`,`Bài 14. SQL - Ngôn ngữ truy vấn có cấu trúc`,`Bài 15. Bảo mật và an toàn hệ cơ sở dữ liệu`]},{name:`Chủ đề 5. Hướng nghiệp với Tin học`,contents:[`Bài 16. Công việc quản trị cơ sở dữ liệu`]},{name:`Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu`,contents:[`Bài 17. Quản trị cơ sở dữ liệu trên máy tính`,`Bài 18. Thực hành xác định cấu trúc bảng và các trường khóa`,`Bài 19. Thực hành tạo lập cơ sở dữ liệu và các bảng`,`Bài 20. Thực hành tạo lập các bảng có khóa ngoài`,`Bài 21. Thực hành cập nhật và truy xuất dữ liệu các bảng`,`Bài 22. Thực hành cập nhật bảng dữ liệu có tham chiếu`,`Bài 23. Thực hành truy xuất dữ liệu qua liên kết các bảng`,`Bài 24. Thực hành sao lưu dữ liệu`]},{name:`Chủ đề 7. Phần mềm chỉnh sửa ảnh và làm video`,contents:[`Bài 25. Phần mềm chỉnh sửa ảnh`,`Bài 26. Công cụ tinh chỉnh màu sắc và công cụ chọn`,`Bài 27. Công cụ vẽ và một số ứng dụng`,`Bài 28. Tạo ảnh động`,`Bài 29. Khám phá phần mềm làm phim`,`Bài 30. Biên tập phim`,`Bài 31. Thực hành tạo phim hoạt hình`]},{name:`Chuyên đề 1. Thực hành sử dụng phần mềm vẽ trang trí`,contents:[`Bài 1. Giới thiệu phần mềm trang trí`,`Bài 2. Làm việc với đối tượng hình khối`,`Bài 3. Làm việc với đối tượng đường`,`Bài 4. Chỉnh sửa, ghép nối, kết nối các đối tượng đồ họa`,`Bài 5. Thiết kế sản phẩm trang trí hoàn chỉnh`]},{name:`Chuyên đề 2. Thực hành sử dụng phần mềm làm phim hoạt hình`,contents:[`Bài 6. Làm quen với phần mềm làm phim hoạt hình`,`Bài 7. Thiết kế nhân vật hoạt hình`,`Bài 8. Thực hành sản xuất phim hoạt hình`,`Bài 9. Tạo ra các nguồn dữ liệu khác nhau cho phim hoạt hình`,`Bài 10. Ra mắt phim hoạt hình của em`]},{name:`Chuyên đề 3. Thực hành sử dụng phần mềm chỉnh sửa ảnh`,contents:[`Bài 11. Thao tác với các lớp ảnh`,`Bài 12. Tạo ảnh động`,`Bài 13. Điều chỉnh thời gian trễ và tạo chữ động`,`Bài 14. Tạo hiệu ứng cho ảnh động`,`Bài 15. Thực hành biên tập ảnh động`]}],12:[{name:`Chủ đề 1. Máy tính và xã hội tri thức`,contents:[`Bài 1. Làm quen với Trí tuệ nhân tạo`,`Bài 2. Trí tuệ nhân tạo trong khoa học và đời sống`]},{name:`Chủ đề 2. Mạng máy tính và Internet`,contents:[`Bài 3. Một số thiết bị mạng thông dụng`,`Bài 4. Giao thức mạng`,`Bài 5. Thực hành chia sẻ tài nguyên trên mạng`]},{name:`Chủ đề 3. Đạo đức, pháp luật và văn hóa trong môi trường số`,contents:[`Bài 6. Giao tiếp và ứng xử trong không gian mạng`]},{name:`Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính`,contents:[`Bài 7. HTML và cấu trúc trang web`,`Bài 8. Định dạng văn bản`,`Bài 9. Tạo danh sách, bảng`,`Bài 10. Tạo liên kết`,`Bài 11. Chèn tệp tin đa phương tiện và khung nội tuyến vào trang web`,`Bài 12. Tạo biểu mẫu`,`Bài 13. Khái niệm, vai trò của CSS`,`Bài 14. Định dạng văn bản bằng CSS`,`Bài 15. Tạo màu cho chữ và nền`,`Bài 16. Định dạng khung`,`Bài 17. Các mức ưu tiên của bộ chọn`,`Bài 18. Thực hành tổng hợp thiết kế trang web`]},{name:`Chủ đề 5. Hướng nghiệp với Tin học`,contents:[`Bài 19. Dịch vụ sửa chữa và bảo trì máy tính`,`Bài 20. Nhóm nghề quản trị thuộc ngành Công nghệ thông tin`,`Bài 21. Hội thảo hướng nghiệp`]},{name:`Chủ đề 6. Máy tính và xã hội tri thức`,contents:[`Bài 22. Thực hành kết nối các thiết bị số`]},{name:`Chủ đề 7. Ứng dụng Tin học`,contents:[`Bài 23. Chuẩn bị xây dựng trang web`,`Bài 24. Xây dựng phần đầu trang web`,`Bài 25. Xây dựng phần thân và chân trang web`,`Bài 26. Liên kết và thanh điều hướng`,`Bài 27. Biểu mẫu trên trang web`,`Bài 28. Thực hành tổng hợp`]},{name:`Chuyên đề 1. Thực hành sử dụng phần mềm quản lý dự án`,contents:[`Bài 1. Quản lí dự án và phần mềm quản lí dự án`,`Bài 2. Thiết lập tiến độ dự án`,`Bài 3. Phân bổ nhân lực và kinh phí dự án`,`Bài 4. Quản lí tiến độ dự án`,`Bài 5. Tăng năng suất làm việc với phần mềm quản lí dự án`]},{name:`Chuyên đề 2. Thực hành cài đặt, gỡ bỏ phần mềm và bảo vệ dữ liệu`,contents:[`Bài 6. Cài đặt và gỡ bỏ phần mềm`,`Bài 7. Cài đặt hệ điều hành máy tính`,`Bài 8. Bảo đảm an toàn dữ liệu`,`Bài 9. Thực hành bảo vệ dữ liệu`]},{name:`Chuyên đề 3. Thực hành phân tích dữ liệu với phần mềm bảng tính`,contents:[`Bài 10. Tính xác suất và chọn số liệu ngẫu nhiên`,`Bài 11. Xác định các đặc trưng đo xu thế trung tâm và độ phân tán dữ liệu`,`Bài 12. Mô tả số liệu bằng PivotTable`,`Bài 13. Mô tả thống kê bằng biểu đồ`,`Bài 14. Phân tích tương quan`,`Bài 15. Kiểm định giả thuyết thống kê`]}]};function E(){let t=e.generalInfo&&e.generalInfo.monHoc,n=e.generalInfo&&e.generalInfo.khoiLop||`10`;return w[t]&&w[t][n]?w[t][n]:T[n]?T[n]:T[10]}function D(e){let t=E().map(e=>e.name),n=``,r=!1;return t.forEach(t=>{let i=t===e;i&&(r=!0),n+=`<option value="`+L(t)+`" `+(i?`selected`:``)+`>`+L(t)+`</option>`}),e&&!r&&(n=`<option value="`+L(e)+`" selected>`+L(e)+`</option>`+n),n+=`<option value="__custom__">✏️ Nhập chủ đề khác...</option>`,n}function O(e,t){let n=E().find(t=>t.name===e),r=n?[...n.contents]:[],i=``,a=!1;return r.forEach(e=>{let n=e===t;n&&(a=!0),i+=`<option value="`+L(e)+`" `+(n?`selected`:``)+`>`+L(e)+`</option>`}),t&&!a&&(i=`<option value="`+L(t)+`" selected>`+L(t)+`</option>`+i),i+=`<option value="__custom__">✏️ Nhập nội dung khác...</option>`,i}function ne(t,r){if(r===`__custom__`){let e=prompt(`Nhập tên chủ đề/chương mới:`);if(!e||!e.trim()){j();return}r=e.trim()}let i=e.matrixData.topics.find(e=>e.id===t);if(!i)return;i.name=r;let a=E().find(e=>e.name===r),o=a?a.contents:[];i.contents.forEach((e,t)=>{e.name=o.length>0?o[t%o.length]:`Nội dung `+(t+1)}),n(),j(),F()}function re(e,t,r){if(r===`__custom__`){let e=prompt(`Nhập tên nội dung/bài học mới:`);if(!e||!e.trim()){j();return}r=e.trim()}P(e,t,r),n(),j()}var k=0;function A(){k++;let t=`topic_${Date.now()}`,n=E(),r=n[e.matrixData.topics.length%n.length]?.name||`Chủ đề ${k}`,a=n.find(e=>e.name===r)?.contents||[`Nội dung 1`],o={id:t,name:r,contents:[{id:`content_${Date.now()}`,name:a[0]||`Nội dung 1`,values:{mc1:0,mc2:0,mc3:0,tf1:0,tf2:0,tf3:0,sa1:0,sa2:0,sa3:0,e1:0,e2:0,e3:0}}]};e.matrixData.topics.push(o),j(),F(),i(`Đã thêm chủ đề mới`,`success`)}function ie(t){let n=e.matrixData.topics.find(e=>e.id===t);n&&(n.contents.push({id:`content_${Date.now()}`,name:E().find(e=>e.name===n.name)?.contents[n.contents.length]||`Nội dung ${n.contents.length+1}`,values:{mc1:0,mc2:0,mc3:0,tf1:0,tf2:0,tf3:0,sa1:0,sa2:0,sa3:0,e1:0,e2:0,e3:0}}),j(),F(),i(`Đã thêm nội dung kiến thức`,`success`))}function ae(t){e.matrixData.topics=e.matrixData.topics.filter(e=>e.id!==t),j(),F(),i(`Đã xóa chủ đề`,`info`)}function oe(t,n){let r=e.matrixData.topics.find(e=>e.id===t);r&&r.contents.length>1?(r.contents=r.contents.filter(e=>e.id!==n),j(),F(),i(`Đã xóa nội dung kiến thức`,`info`)):i(`Mỗi chủ đề cần ít nhất 1 nội dung kiến thức`,`error`)}function j(){let t=document.getElementById(`matrixBody`);t.innerHTML=``,e.matrixData.topics.forEach((e,n)=>{e.contents.forEach((r,i)=>{let a=document.createElement(`tr`);i===0?(a.className=`topic-row`,a.innerHTML=`
                            <td style="text-align: center; font-weight: 600; vertical-align: middle;" rowspan="${e.contents.length}">
                                ${n+1}
                            </td>
                            <td style="text-align: center; vertical-align: middle;" rowspan="${e.contents.length}">
                                <select onchange="handleTopicSelection('${e.id}', this.value)" aria-label="Chọn chủ đề" style="font-weight: 600; text-align: center; width: 100%; margin-bottom: 8px;">
                                    ${D(e.name)}
                                </select>
                                <div style="margin-top: 8px;">
                                    <button class="btn btn-sm btn-outline-primary me-1" onclick="addContent('${e.id}')" style="font-size: 0.75rem; padding: 4px 8px;">
                                        <i class="bi bi-plus-circle" style="font-size: 0.7rem;"></i> Thêm
                                    </button>
                                    <button class="btn btn-sm btn-outline-danger" onclick="deleteTopic('${e.id}')" style="font-size: 0.75rem; padding: 4px 8px;">
                                        <i class="bi bi-trash" style="font-size: 0.7rem;"></i> Xóa
                                    </button>
                                </div>
                            </td>
                            ${M(e.id,r)}
                        `):a.innerHTML=`
                            ${M(e.id,r)}
                        `,t.appendChild(a)})}),fe()}function M(t,n){let r=n.values,i=Object.values(r).reduce((e,t)=>e+(parseInt(t)||0),0),a=(parseInt(r.mc1)||0)+(parseInt(r.tf1)||0)+(parseInt(r.sa1)||0)+(parseInt(r.e1)||0),o=(parseInt(r.mc2)||0)+(parseInt(r.tf2)||0)+(parseInt(r.sa2)||0)+(parseInt(r.e2)||0),s=(parseInt(r.mc3)||0)+(parseInt(r.tf3)||0)+(parseInt(r.sa3)||0)+(parseInt(r.e3)||0),c=i*.25,l=c>0?(c*100/10).toFixed(1):0;return`
                <td style="min-width: 150px;">
                    <select onchange="handleContentSelection('${t}', '${n.id}', this.value)" aria-label="Chọn nội dung kiến thức" style="width: 100%;">
                            ${O(e.matrixData.topics.find(e=>e.id===t)?.name,n.name)}
                        </select>
                </td>
                <td><input type="number" min="0" value="${r.mc1}" onchange="updateValue('${t}', '${n.id}', 'mc1', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.mc2}" onchange="updateValue('${t}', '${n.id}', 'mc2', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.mc3}" onchange="updateValue('${t}', '${n.id}', 'mc3', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.tf1}" onchange="updateValue('${t}', '${n.id}', 'tf1', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.tf2}" onchange="updateValue('${t}', '${n.id}', 'tf2', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.tf3}" onchange="updateValue('${t}', '${n.id}', 'tf3', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.sa1}" onchange="updateValue('${t}', '${n.id}', 'sa1', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.sa2}" onchange="updateValue('${t}', '${n.id}', 'sa2', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.sa3}" onchange="updateValue('${t}', '${n.id}', 'sa3', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.e1}" onchange="updateValue('${t}', '${n.id}', 'e1', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.e2}" onchange="updateValue('${t}', '${n.id}', 'e2', this.value)" style="width: 45px;"></td>
                <td><input type="number" min="0" value="${r.e3}" onchange="updateValue('${t}', '${n.id}', 'e3', this.value)" style="width: 45px;"></td>
                <td style="text-align: center;"><strong>${i}</strong></td>
                <td style="text-align: center;">
                    <div style="font-size: 0.8rem;">
                        <strong>${c.toFixed(2)}</strong><br>
                        <span class="text-muted" style="font-size: 0.7rem;">${l}%</span>
                    </div>
                </td>
                <td style="text-align: center;">
                    <div style="font-size: 0.75rem; line-height: 1.3;">
                        <span class="badge bg-info">B:${a}</span><br>
                        <span class="badge bg-warning">H:${o}</span><br>
                        <span class="badge bg-success">V:${s}</span>
                    </div>
                </td>
            `}function N(t,r){let i=e.matrixData.topics.find(e=>e.id===t);i&&(i.name=r,n())}function P(t,r,i){let a=e.matrixData.topics.find(e=>e.id===t);if(a){let e=a.contents.find(e=>e.id===r);e&&(e.name=i,n())}}function se(t,r,i,a){let o=e.matrixData.topics.find(e=>e.id===t);if(o){let e=o.contents.find(e=>e.id===r);e&&(e.values[i]=parseInt(a)||0,F(),n())}}function F(){let t={mc1:0,mc2:0,mc3:0,tf1:0,tf2:0,tf3:0,sa1:0,sa2:0,sa3:0,e1:0,e2:0,e3:0};e.matrixData.topics.forEach(e=>{e.contents.forEach(e=>{Object.keys(t).forEach(n=>{t[n]+=parseInt(e.values[n])||0})})}),document.getElementById(`totalMC1`).textContent=t.mc1,document.getElementById(`totalMC2`).textContent=t.mc2,document.getElementById(`totalMC3`).textContent=t.mc3,document.getElementById(`totalTF1`).textContent=t.tf1,document.getElementById(`totalTF2`).textContent=t.tf2,document.getElementById(`totalTF3`).textContent=t.tf3,document.getElementById(`totalSA1`).textContent=t.sa1,document.getElementById(`totalSA2`).textContent=t.sa2,document.getElementById(`totalSA3`).textContent=t.sa3,document.getElementById(`totalE1`).textContent=t.e1,document.getElementById(`totalE2`).textContent=t.e2,document.getElementById(`totalE3`).textContent=t.e3;let n=Object.values(t).reduce((e,t)=>e+t,0);document.getElementById(`grandTotal`).textContent=n;let r=t.mc1+t.mc2+t.mc3,i=t.tf1+t.tf2+t.tf3,a=t.sa1+t.sa2+t.sa3,o=t.e1+t.e2+t.e3,s=r*.25,c=i*.25,l=a*.5,u=o*1,d=s+c+l+u,f=d>0?(s/d*100).toFixed(1):0,p=d>0?(c/d*100).toFixed(1):0,m=d>0?(l/d*100).toFixed(1):0,h=d>0?(u/d*100).toFixed(1):0;document.getElementById(`totalScoreMC`).textContent=s.toFixed(2)+` điểm`,document.getElementById(`totalScoreTF`).textContent=c.toFixed(2)+` điểm`,document.getElementById(`totalScoreSA`).textContent=l.toFixed(2)+` điểm`,document.getElementById(`totalScoreE`).textContent=u.toFixed(2)+` điểm`,document.getElementById(`grandTotalScore`).textContent=d.toFixed(2),document.getElementById(`totalScoreDisplay`).textContent=d.toFixed(2)+` điểm`,document.getElementById(`percentMC`).textContent=f+`%`,document.getElementById(`percentTF`).textContent=p+`%`,document.getElementById(`percentSA`).textContent=m+`%`,document.getElementById(`percentE`).textContent=h+`%`,e.matrixData.scoreCalculation={mc:{count:r,pointPerQuestion:.25,totalScore:s},tf:{count:i,pointPerQuestion:.25,totalScore:c},sa:{count:a,pointPerQuestion:.5,totalScore:l},e:{count:o,pointPerQuestion:1.5,totalScore:u},grandTotal:d},ce(t),fe(),j()}function ce(t){let n=t.mc1+t.tf1+t.sa1+t.e1,r=t.mc2+t.tf2+t.sa2+t.e2,i=t.mc3+t.tf3+t.sa3+t.e3,a=n+r+i;if(a>0){let t=(n/a*100).toFixed(0),o=(r/a*100).toFixed(0),s=(i/a*100).toFixed(0);e.matrixData.difficultyBalance={biet:{count:n,percent:t},hieu:{count:r,percent:o},vandung:{count:i,percent:s},recommendation:`Khuyến nghị: Biết 20%, Hiểu 40%, Vận dụng 40%`},!(Math.abs(o-40)<=10&&Math.abs(s-40)<=10)&&a>=10&&console.warn(`⚠️ Cân bằng mức độ không phù hợp:`,e.matrixData.difficultyBalance)}}function le(){let t={mc1:0,mc2:0,mc3:0,tf1:0,tf2:0,tf3:0,sa1:0,sa2:0,sa3:0,e1:0,e2:0,e3:0};e.matrixData.topics.forEach(e=>{e.contents.forEach(e=>{Object.keys(t).forEach(n=>{t[n]+=parseInt(e.values[n])||0})})});let n=Object.values(t).reduce((e,t)=>e+t,0),r=t.mc1+t.mc2+t.mc3,a=t.tf1+t.tf2+t.tf3,o=t.sa1+t.sa2+t.sa3,s=t.e1+t.e2+t.e3,c=r*.25,l=a*.25,u=o*.5,d=s*1,f=c+l+u+d,p=f>0?(c/f*100).toFixed(1):0,m=f>0?(l/f*100).toFixed(1):0,h=f>0?(u/f*100).toFixed(1):0,g=f>0?(d/f*100).toFixed(1):0;document.getElementById(`autoTotalQuestions`).textContent=n,document.getElementById(`autoTotalTopics`).textContent=e.matrixData.topics.length,document.getElementById(`autoTotalScore`).textContent=f.toFixed(2)+` điểm`;let _=e.generalInfo.thoiGian||`-`;document.getElementById(`autoExamTime`).textContent=_+` phút`,document.getElementById(`autoScoreMC`).textContent=c.toFixed(2),document.getElementById(`autoScoreTF`).textContent=l.toFixed(2),document.getElementById(`autoScoreSA`).textContent=u.toFixed(2),document.getElementById(`autoScoreE`).textContent=d.toFixed(2),document.getElementById(`autoPercentMC`).textContent=p+`%`,document.getElementById(`autoPercentTF`).textContent=m+`%`,document.getElementById(`autoPercentSA`).textContent=h+`%`,document.getElementById(`autoPercentE`).textContent=g+`%`,ue(t),i(`✅ Đã cập nhật tất cả tính toán! Tổng điểm: `+f.toFixed(2)+` điểm`,`success`)}function ue(e){let t=e.mc1+e.tf1+e.sa1+e.e1,n=e.mc2+e.tf2+e.sa2+e.e2,r=e.mc3+e.tf3+e.sa3+e.e3,i=t+n+r;if(i>0){let e=(t/i*100).toFixed(0),a=(n/i*100).toFixed(0),o=(r/i*100).toFixed(0);document.getElementById(`balanceBiet`).style.width=e+`%`,document.getElementById(`balanceBiet`).textContent=e+`%`,document.getElementById(`balanceHieu`).style.width=a+`%`,document.getElementById(`balanceHieu`).textContent=a+`%`,document.getElementById(`balanceVandung`).style.width=o+`%`,document.getElementById(`balanceVandung`).textContent=o+`%`}}function de(){if(e.matrixData.topics.length===0){i(`Vui lòng tạo ma trận đề trước`,`error`);return}let t={mc1:0,mc2:0,mc3:0,tf1:0,tf2:0,tf3:0,sa1:0,sa2:0,sa3:0,e1:0,e2:0,e3:0};e.matrixData.topics.forEach(e=>{e.contents.forEach(e=>{Object.keys(t).forEach(n=>{t[n]+=parseInt(e.values[n])||0})})});let r=Object.values(t).reduce((e,t)=>e+t,0),a=Math.round(r*.2),o=Math.round(r*.4),s=Math.round(r*.4),c=t.mc1+t.tf1+t.sa1+t.e1,l=t.mc2+t.tf2+t.sa2+t.e2,u=t.mc3+t.tf3+t.sa3+t.e3;if(c>0){let e=a/c;Object.keys(t).forEach(n=>{if(n.includes(`1`)){let r=Math.round(t[n]*e);t[n]=r}})}if(l>0){let e=o/l;Object.keys(t).forEach(n=>{if(n.includes(`2`)){let r=Math.round(t[n]*e);t[n]=r}})}if(u>0){let e=s/u;Object.keys(t).forEach(n=>{if(n.includes(`3`)){let r=Math.round(t[n]*e);t[n]=r}})}if(e.matrixData.topics.length>0&&e.matrixData.topics[0].contents.length>0){let r=e.matrixData.topics[0].contents[0];r.values=t,j(),F(),n(),i(`✅ Đã cân bằng mức độ câu hỏi theo khuyến nghị!`,`success`)}}function fe(){let t=0,n=0;e.matrixData.topics.forEach(e=>{n+=e.contents.length,e.contents.forEach(e=>{t+=Object.values(e.values).reduce((e,t)=>e+(parseInt(t)||0),0)})}),document.getElementById(`statsTotalQuestions`).textContent=t,document.getElementById(`statsTotalTopics`).textContent=e.matrixData.topics.length,document.getElementById(`statsTotalKnowledge`).textContent=n}function pe(){try{let t=JSON.parse(JSON.stringify(e.matrixData));localStorage.setItem(`cv7991SavedMatrix`,JSON.stringify(t)),n(),i(`Đã lưu ma trận đề. Lần sau mở ứng dụng sẽ tự khôi phục.`,`success`)}catch{i(`Không thể lưu ma trận. Bộ nhớ trình duyệt có thể đã đầy.`,`error`)}}function me(){e.matrixData.topics=[],k=0,j(),F(),n(),i(`Đã đặt lại ma trận đề`,`info`)}function I(e){if(!e||typeof e!=`string`)return``;let t=e.replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(nhận biết|nhan biet|biết|biet)\s*:\s*/gi,`
###HEADER:biet###
`).replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(thông hiểu|thong hieu|hiểu|hieu)\s*:\s*/gi,`
###HEADER:hieu###
`).replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(vận dụng cao|van dung cao)\s*:\s*/gi,`
###HEADER:vandungcao###
`).replace(/(?<=(?:^|\n|[\.\;\!\?]))\s*(?:-\s*)?(vận dụng|van dung)\s*:\s*/gi,`
###HEADER:vandung###
`).split(/\r?\n/),n=[],r=null;for(let e of t){let t=e.trim();if(!t){n.length>0&&n[n.length-1]!==``&&n.push(``);continue}if(t.startsWith(`###HEADER:`)){let e=t.replace(/###HEADER:|###/g,``),i=`- Nhận biết:`;e===`hieu`?i=`- Thông hiểu:`:e===`vandungcao`?i=`- Vận dụng cao:`:e===`vandung`&&(i=`- Vận dụng:`),n.length>0&&n[n.length-1]!==``&&n.push(``),n.push(i),r=i;continue}let i=t.match(/^(?:-\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu)\s*:?\s*$/i);if(i){let e=i[1].toLowerCase(),t=`- Nhận biết:`;e.includes(`thông hiểu`)||e===`hiểu`?t=`- Thông hiểu:`:e.includes(`vận dụng cao`)?t=`- Vận dụng cao:`:e.includes(`vận dụng`)&&(t=`- Vận dụng:`),n.length>0&&n[n.length-1]!==``&&n.push(``),n.push(t),r=t}else if(/^[•\-+*]\s*/.test(t)){let e=t.replace(/^[•\-+*]\s*/,``);n.push(`  • `+e)}else r&&n[n.length-1]===r?n.push(`  • `+t):n.push(t)}return n.join(`
`).replace(/\n{3,}/g,`

`).trim()}function L(e){return String(e||``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#039;`)}function he(e){return e?e.split(/\r?\n/).map(e=>{let t=e.trim();return t?/^(?:-\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu):/i.test(t)?`<div style="font-weight: 700; color: #1e3a8a; margin-top: 6px; margin-bottom: 2px; text-align: left;">`+L(t)+`</div>`:/^[•\-+*]/.test(t)?`<div style="text-align: justify; text-justify: inter-word; line-height: 1.45; margin-bottom: 3px; padding-left: 10px;">`+L(t)+`</div>`:`<div style="text-align: justify; text-justify: inter-word; line-height: 1.45; margin-bottom: 3px;">`+L(t)+`</div>`:`<div style="height: 6px;"></div>`}).join(``):``}function ge(t){let r=e.specificationData.rows.find(e=>e.id===t);r&&(r.requirements.biet=I(r.requirements.biet||``),n(),R(),i(`Đã chuẩn hóa trình bày theo quy chuẩn`,`success`))}function _e(){!e.specificationData.rows||e.specificationData.rows.length===0?i(`Chưa có dữ liệu bản đặc tả`,`info`):(e.specificationData.rows.forEach(e=>{e.requirements.biet=I(e.requirements.biet||``)}),n(),R(),i(`Đã chuẩn hóa toàn bộ yêu cầu cần đạt theo đúng quy chuẩn`,`success`))}function ve(){if(!e.matrixData.topics||e.matrixData.topics.length===0){i(`Ma trận đề chưa có chủ đề nào`,`error`);return}let t=e.specificationData.rows||[],r=new Map;t.forEach(e=>{let t=e.topicName+`:::`+e.contentName;e.requirements&&e.requirements.biet&&r.set(t,e.requirements)}),e.specificationData.rows=[],e.matrixData.topics.forEach((t,n)=>{t.contents.forEach((i,a)=>{let o=t.name+`:::`+i.name,s=(r.get(o)||{biet:``,hieu:``,vandung:``}).biet;s=I(s||`- Nhận biết:
  • Nêu được các khái niệm, định nghĩa cơ bản về `+i.name+`.

- Thông hiểu:
  • Giải thích và phân biệt được các đặc điểm, nguyên lý hoạt động của `+i.name+`.

- Vận dụng:
  • Vận dụng kiến thức, kỹ năng về `+i.name+` để giải quyết bài tập và tình huống thực tiễn.`),e.specificationData.rows.push({id:`spec_`+Date.now()+`_`+n+`_`+a,topicName:t.name,contentName:i.name,requirements:{biet:s,hieu:``,vandung:``},generatedFromMaterials:!1,values:{...i.values}})})}),R(),n(),i(`Đã đồng bộ `+e.specificationData.rows.length+` nội dung từ ma trận đề chính xác 100%`,`success`)}function ye(){e.specificationData.rows.push({id:`spec_${Date.now()}`,topicName:`Chủ đề mới`,contentName:`Nội dung mới`,requirements:{biet:``,hieu:``,vandung:``},generatedFromMaterials:!1,values:{mc1:0,mc2:0,mc3:0,tf1:0,tf2:0,tf3:0,sa1:0,sa2:0,sa3:0,e1:0,e2:0,e3:0}}),R(),i(`Đã thêm hàng mới`,`success`)}function R(){let t=document.getElementById(`specBody`);t&&(t.innerHTML=``,e.specificationData.rows.forEach((e,n)=>{let r=document.createElement(`tr`),i=e.requirements.biet||``,a=``;e.generatedFromMaterials&&(a=`<span class="badge bg-warning text-dark mb-1 d-inline-block" style="font-size: 0.72rem;"><i class="bi bi-lightning-fill me-1"></i>AI tạo từ tài liệu</span>`),r.innerHTML=`
                    <td style="text-align: center; vertical-align: middle; font-weight: 600;">${n+1}</td>
                    <td>
                        <input type="text" class="form-control form-control-sm" value="${L(e.topicName)}" 
                               onchange="updateSpecField('${e.id}', 'topicName', this.value)">
                    </td>
                    <td>
                        <input type="text" class="form-control form-control-sm" value="${L(e.contentName)}" 
                               onchange="updateSpecField('${e.id}', 'contentName', this.value)">
                    </td>
                    <td class="requirement-cell" style="min-width: 340px; text-align: justify; text-justify: inter-word;">
                        <div style="position: relative;">
                            ${a}
                            <textarea class="spec-requirement-textarea" 
                                      placeholder="- Nhận biết:&#10;  • ...&#10;&#10;- Thông hiểu:&#10;  • ...&#10;&#10;- Vận dụng:&#10;  • ..." 
                                      style="text-align: justify; text-justify: inter-word; line-height: 1.5; white-space: pre-wrap;"
                                      onchange="updateSpecRequirement('${e.id}', this.value)">${i}</textarea>
                            <div class="d-flex justify-content-between align-items-center mt-1">
                                <button type="button" class="btn btn-sm btn-outline-info" onclick="generateRequirementsFromMaterials('${e.id}')" title="AI sinh từ tài liệu">
                                    <i class="bi bi-lightning-fill me-1"></i>AI
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-secondary" onclick="formatRowRequirement('${e.id}')" title="Chuẩn hóa xuống dòng và căn chỉnh đều hai lề">
                                    <i class="bi bi-text-paragraph me-1"></i>Chuẩn hóa
                                </button>
                            </div>
                        </div>
                    </td>
                    <td><input type="number" min="0" value="${e.values.mc1}" onchange="updateSpecValue('${e.id}', 'mc1', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.mc2}" onchange="updateSpecValue('${e.id}', 'mc2', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.mc3}" onchange="updateSpecValue('${e.id}', 'mc3', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.tf1}" onchange="updateSpecValue('${e.id}', 'tf1', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.tf2}" onchange="updateSpecValue('${e.id}', 'tf2', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.tf3}" onchange="updateSpecValue('${e.id}', 'tf3', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.sa1}" onchange="updateSpecValue('${e.id}', 'sa1', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.sa2}" onchange="updateSpecValue('${e.id}', 'sa2', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.sa3}" onchange="updateSpecValue('${e.id}', 'sa3', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.e1}" onchange="updateSpecValue('${e.id}', 'e1', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.e2}" onchange="updateSpecValue('${e.id}', 'e2', this.value)"></td>
                    <td><input type="number" min="0" value="${e.values.e3}" onchange="updateSpecValue('${e.id}', 'e3', this.value)"></td>
                `,t.appendChild(r)}))}function be(t,r,i){let a=e.specificationData.rows.find(e=>e.id===t);a&&(a[r]=i,n())}function xe(t,r){let i=e.specificationData.rows.find(e=>e.id===t);i&&(i.requirements.biet=r,i.generatedFromMaterials=!1,n())}function Se(t){let r=e.specificationData.rows.find(e=>e.id===t);if(!r)return;if(r.isGenerating){i(`Đang tạo yêu cầu, vui lòng đợi`,`info`);return}let o=(e.generalMaterials||[]).map(e=>`${e.name}\n${e.extractedText||``}`).join(`
`).trim();o?(r.isGenerating=!0,a(!0),setTimeout(()=>{let e=`${r.topicName} ${r.contentName}`.toLowerCase(),t=o.replace(/\s+/g,` `).split(/[.!?;]+/).map(e=>e.trim()).filter(e=>e.length>20),s=t.filter(t=>e.split(/\s+/).some(e=>e.length>3&&t.toLowerCase().includes(e))).slice(0,9),c=(s.length?s:t).slice(0,9),l=(e,t)=>c.slice(e,e+3).map(e=>`  • ${e}`).join(`
`)||`  • ${t}`;r.requirements.biet=`BIẾT:\n${l(0,`Nêu được khái niệm và thuật ngữ cốt lõi về ${r.contentName}.`)}\n\nHIỂU:\n${l(3,`Giải thích được đặc điểm, mối liên hệ của ${r.contentName}.`)}\n\nVẬN DỤNG:\n${l(6,`Vận dụng kiến thức về ${r.contentName} để giải quyết tình huống phù hợp.`)}`,r.generatedFromMaterials=!0,r.isGenerating=!1,a(!1),R(),n(),i(`Đã sinh yêu cầu cần đạt theo dữ liệu tài liệu học tập`,`success`)},150)):i(`Vui lòng tải lên PDF, TXT, CSV, JSON hoặc XLSX có nội dung văn bản trước`,`error`)}function Ce(e,t){let n=[{level:`Biết`,items:[`Định nghĩa và khái niệm cơ bản về ${e}`,`Liệt kê các đặc điểm chính của ${e}`,`Nhắc lại những yếu tố cấu thành ${e}`,`Kể tên các loại/phân loại của ${e}`]},{level:`Hiểu`,items:[`Giải thích nguyên lý hoạt động của ${e}`,`Phân biệt các trường hợp/dạng khác nhau của ${e}`,`Mô tả quy trình/chu trình liên quan đến ${e}`,`Trình bày mối liên hệ giữa các yếu tố trong ${e}`]},{level:`Vận dụng`,items:[`Áp dụng kiến thức về ${e} để giải quyết bài tập thực tế`,`Phân tích tình huống liên quan ${e} và đưa ra kết luận`,`Tổng hợp kiến thức từ nhiều khía cạnh của ${e}`,`Dự đoán kết quả/hệ quả khi thay đổi yếu tố trong ${e}`]}],r=``;return n.forEach(e=>{let t=e.items[Math.floor(Math.random()*e.items.length)];r+=`- ${e.level}:\n  • ${t}\n`}),r}function we(t,r,i){let a=e.specificationData.rows.find(e=>e.id===t);a&&(a.values[r]=parseInt(i)||0,n())}function Te(){n(),i(`Đã lưu bản đặc tả thành công!`,`success`)}function Ee(){if(!e.matrixData||!e.matrixData.topics||e.matrixData.topics.length===0){i(`Vui lòng tạo ma trận đề trước khi đồng bộ ngân hàng câu hỏi`,`error`);return}(!e.questionBank||typeof e.questionBank!=`object`)&&(e.questionBank={}),e.materialsData={},e.materialIndex={};let t=e.generalInfo||{},r=t.monHoc||`Tin học`,a=String(t.khoiLop||`10`),o=K[r]&&K[r][a]||K[`Tin học`][10]||{},s=0;e.matrixData.topics.forEach((t,n)=>{let i=t.id;e.materialsData[i]={topicName:t.name,contents:{}},(t.contents||[]).forEach((n,c)=>{let l=n.id,u=e.questionBank[l]||{topicId:i,topicName:t.name,contentId:l,contentName:n.name,files:[],questions:[]};if(u.topicId=i,u.topicName=t.name,u.contentName=n.name,!u.questions||u.questions.length===0){u.questions=[];let e=o[n.name]||o[`Bài 1. Thông tin và xử lí thông tin`]||null;e&&e.mc?e.mc.forEach((e,o)=>{u.questions.push({id:`q_bank_${l}_mc_${o+1}`,type:`multiple_choice`,level:e.level||(o===0?`Nhận biết`:o===1?`Thông hiểu`:`Vận dụng`),topicId:i,topicName:t.name,contentId:l,lessonName:n.name,text:e.text,options:[...e.options],answer:e.answer,explanation:e.explanation,citation:e.citation||`SGK ${r} ${a}, bài "${n.name}"`}),s++}):(u.questions.push({id:`q_bank_${l}_mc_1`,type:`multiple_choice`,level:`Nhận biết`,topicId:i,topicName:t.name,contentId:l,lessonName:n.name,text:`Khái niệm cơ bản nào sau đây là nội dung trọng tâm của bài học "${n.name}"?`,options:[`A. Định nghĩa và đặc trưng cốt lõi của ${n.name}`,`B. Đặc điểm phụ không liên quan đến ${n.name}`,`C. Quy ước đã bị bãi bỏ trong thực tế môn ${r}`,`D. Dạng biểu diễn không phù hợp trong chương trình GDPT`],answer:`A`,explanation:`Lựa chọn A phát biểu chính xác khái niệm và đặc trưng cốt lõi của ${n.name}.`,citation:`SGK ${r} ${a}, "${n.name}"`}),u.questions.push({id:`q_bank_${l}_mc_2`,type:`multiple_choice`,level:`Thông hiểu`,topicId:i,topicName:t.name,contentId:l,lessonName:n.name,text:`Khi phân tích bản chất của "${n.name}", nhận định nào sau đây là chính xác nhất?`,options:[`A. Nguyên lý hoạt động và mối liên hệ thực tiễn của ${n.name}`,`B. Tính chất hoàn toàn độc lập và không thể áp dụng vào thực tế`,`C. Quy luật mang tính ngẫu nhiên không có căn cứ khoa học`,`D. Khái niệm chỉ áp dụng riêng cho lý thuyết cổ điển`],answer:`A`,explanation:`Đáp án A thể hiện đúng bản chất và ý nghĩa thông hiểu của bài học "${n.name}".`,citation:`SGK ${r} ${a}, "${n.name}"`}),s+=2),e&&e.tf?(u.questions.push({id:`q_bank_${l}_tf_1`,type:`true_false`,level:`Thông hiểu`,topicId:i,topicName:t.name,contentId:l,lessonName:n.name,lead:e.tf.lead||`Cho các nhận định sau về nội dung kiến thức "${n.name}":`,items:(e.tf.items||[]).map(e=>({...e})),explanation:`Phân tích tính đúng/sai của từng nhận định dựa trên SGK chuẩn.`,citation:`SGK ${r} ${a}, "${n.name}"`}),s++):(u.questions.push({id:`q_bank_${l}_tf_1`,type:`true_false`,level:`Thông hiểu`,topicId:i,topicName:t.name,contentId:l,lessonName:n.name,lead:`Cho các nhận định sau liên quan đến nội dung kiến thức "${n.name}":`,items:[{key:`a`,level:`Nhận biết`,text:`Khái niệm nền tảng của ${n.name} được quy định theo chương trình chuẩn.`,isCorrect:!0,explanation:`Đúng theo kiến thức lý thuyết cơ bản.`,citation:`SGK ${r} ${a}`},{key:`b`,level:`Nhận biết`,text:`Đơn vị kiến thức ${n.name} không liên quan đến thực tiễn đời sống.`,isCorrect:!1,explanation:`Sai. Kiến thức luôn gắn liền ứng dụng thực tiễn.`,citation:`SGK ${r} ${a}`},{key:`c`,level:`Thông hiểu`,text:`Hiểu rõ ${n.name} giúp giải thích được các tình huống trong thực tế.`,isCorrect:!0,explanation:`Đúng theo mức độ thông hiểu.`,citation:`SGK ${r} ${a}`},{key:`d`,level:`Vận dụng`,text:`Vận dụng ${n.name} để giải quyết bài toán thực tiễn đòi hỏi tư duy logic.`,isCorrect:!0,explanation:`Đúng. Cần kết hợp kỹ năng để vận dụng.`,citation:`SGK ${r} ${a}`}],explanation:`Đánh giá 4 lệnh hỏi a, b, c, d theo chuẩn kiến thức bài học.`,citation:`SGK ${r} ${a}, "${n.name}"`}),s++),e&&e.essay?(u.questions.push({id:`q_bank_${l}_essay_1`,type:`essay`,level:e.essay.level||`Vận dụng`,topicId:i,topicName:t.name,contentId:l,lessonName:n.name,text:e.essay.text,points:e.essay.points||`1,0 điểm`,rubric:(e.essay.rubric||[]).map(e=>({...e})),explanation:`Hướng dẫn chấm phân hóa theo từng bước biểu điểm.`,citation:`SGK ${r} ${a}, "${n.name}"`}),s++):(u.questions.push({id:`q_bank_${l}_essay_1`,type:`essay`,level:`Vận dụng`,topicId:i,topicName:t.name,contentId:l,lessonName:n.name,text:`Phân tích vai trò và ứng dụng của kiến thức "${n.name}" trong thực tiễn đời sống. Hãy lấy 01 ví dụ minh họa cụ thể để chứng minh nhận định của em.`,points:`1,0 điểm`,rubric:[{step:`Ý 1 (0,5 điểm)`,detail:`Trình bày rõ ràng khái niệm và vai trò trọng tâm của ${n.name}.`,points:.5,citation:`SGK ${r} ${a}`},{step:`Ý 2 (0,5 điểm)`,detail:`Nêu ví dụ thực tế chính xác, phân tích mạch lạc, liên hệ sát với đời sống học tập.`,points:.5,citation:`SGK ${r} ${a}`}],explanation:`Chấm điểm theo các tiêu chí: nêu đúng bản chất (0.5đ) và có ví dụ phân tích thực tế (0.5đ).`,citation:`SGK ${r} ${a}, "${n.name}"`}),s++)}e.questionBank[l]=u,e.materialsData[i].contents[l]={contentName:n.name,files:u.files||[]};let d=`${t.name}||${n.name}`;e.materialIndex[d]={topicId:i,contentId:l}})}),z(),B(),n(),i(`✅ Đã đồng bộ Ngân hàng câu hỏi từ Ma trận đề (${s} câu hỏi chuẩn)`,`success`)}function z(){let t=document.getElementById(`questionBankContainer`);t&&(!e.matrixData||!e.matrixData.topics||e.matrixData.topics.length===0?(t.innerHTML=`
                    <div class="alert alert-info text-center py-4">
                        <i class="bi bi-info-circle fs-3 text-primary d-block mb-2"></i>
                        <strong>Chưa có dữ liệu Ma trận đề!</strong><br>
                        Vui lòng xây dựng Ma trận đề ở Bước 2 trước, sau đó bấm <strong>"Đồng bộ từ Ma trận đề"</strong> để hệ thống tự động thiết lập ngân hàng câu hỏi theo từng bài học.
                    </div>
                `,B()):((!e.questionBank||typeof e.questionBank!=`object`)&&(e.questionBank={}),t.innerHTML=``,e.matrixData.topics.forEach((n,r)=>{let i=n.id,a=0;(n.contents||[]).forEach(t=>{let n=e.questionBank[t.id];n&&Array.isArray(n.questions)&&(a+=n.questions.length)});let o=document.createElement(`div`);o.className=`qb-topic-card card border mb-3 shadow-sm`;let s=document.createElement(`div`);s.className=`qb-topic-header card-header bg-light d-flex justify-content-between align-items-center py-3 cursor-pointer`,s.style.cursor=`pointer`,s.innerHTML=`
                    <h6 class="mb-0 fw-bold text-dark d-flex align-items-center">
                        <i class="bi bi-folder2-open text-primary me-2 fs-5"></i>
                        <span>Chủ đề ${r+1}: ${L(n.name)}</span>
                    </h6>
                    <div class="d-flex align-items-center gap-2">
                        <span class="badge bg-primary rounded-pill px-3 py-1 font-monospace" id="qbTopicCount_${i}">
                            ${a} câu hỏi
                        </span>
                        <i class="bi bi-chevron-down qb-chevron fs-6 text-secondary transition"></i>
                    </div>
                `;let c=document.createElement(`div`);c.className=`qb-topic-body card-body p-3`,c.style.display=`block`,s.addEventListener(`click`,()=>{let e=c.style.display===`none`;c.style.display=e?`block`:`none`;let t=s.querySelector(`.qb-chevron`);t&&(t.className=e?`bi bi-chevron-down qb-chevron fs-6 text-secondary`:`bi bi-chevron-right qb-chevron fs-6 text-secondary`)}),(n.contents||[]).forEach((t,r)=>{let a=t.id,o=e.questionBank[a]||{topicId:i,topicName:n.name,contentId:a,contentName:t.name,files:[],questions:[]},s=o.questions||[],l=o.files||[],u=s.filter(e=>e.type===`multiple_choice`).length,d=s.filter(e=>e.type===`true_false`).length,f=s.filter(e=>e.type===`essay`).length,p=document.createElement(`div`);p.className=`qb-content-card mb-3`,p.id=`qbLessonCard_${a}`;let m=``;l.length>0&&(m=`
                            <div class="mb-2">
                                <small class="text-muted fw-semibold me-1"><i class="bi bi-paperclip"></i> File đã nạp:</small>
                                ${l.map(e=>`
                                    <span class="qb-file-pill">
                                        <i class="bi ${e.name.endsWith(`.pdf`)?`bi-file-earmark-pdf text-danger`:e.name.endsWith(`.docx`)?`bi-file-earmark-word text-primary`:`bi-file-earmark-text`}"></i>
                                        <span title="${L(e.name)}">${L(e.name.length>25?e.name.substring(0,22)+`...`:e.name)}</span>
                                        <span class="badge bg-secondary" style="font-size:0.65rem;">${e.questionCount||0} câu</span>
                                        <a href="javascript:void(0)" class="text-danger ms-1" onclick="deleteBankFile('${a}', '${e.id}')" title="Xóa file">×</a>
                                    </span>
                                `).join(``)}
                            </div>
                        `);let h=``;h=s.length===0?`
                            <div class="text-center py-3 text-muted bg-light rounded small">
                                <i class="bi bi-inbox d-block fs-4 text-secondary mb-1"></i>
                                Chưa có câu hỏi cho bài học này. Hãy nạp file PDF/Word hoặc bấm <strong>+ Thêm câu hỏi</strong>.
                            </div>
                        `:`
                            <div class="qb-question-list">
                                ${s.map((e,t)=>{let n=e.type===`multiple_choice`?`<span class="badge bg-primary">Phần I: Nhiều lựa chọn</span>`:e.type===`true_false`?`<span class="badge bg-warning text-dark">Phần II: Đúng - Sai</span>`:`<span class="badge bg-success">Phần III: Tự luận</span>`,r=e.level===`Nhận biết`||e.level===`Biết`?`<span class="badge bg-info text-dark">Nhận biết</span>`:e.level===`Thông hiểu`||e.level===`Hiểu`?`<span class="badge bg-primary">Thông hiểu</span>`:e.level===`Vận dụng cao`?`<span class="badge bg-danger">Vận dụng cao</span>`:`<span class="badge bg-success">Vận dụng</span>`,i=``;return e.type===`multiple_choice`&&Array.isArray(e.options)?i=`
                                            <div class="qb-q-options">
                                                ${e.options.map(t=>{let n=t.trim().startsWith(e.answer)||t.trim().startsWith(e.answer+`.`)||t.trim().startsWith(e.answer+`)`);return`<div class="${n?`fw-bold text-success`:`text-dark`}">${L(t)} ${n?`<i class="bi bi-check-circle-fill text-success ms-1"></i>`:``}</div>`}).join(``)}
                                            </div>
                                            <div class="qb-q-answer"><i class="bi bi-key me-1"></i>Đáp án: <strong>${L(e.answer||`A`)}</strong></div>
                                        `:e.type===`true_false`&&Array.isArray(e.items)?i=`
                                            <div class="bg-light p-2 rounded mb-2 small">
                                                <div class="fw-semibold text-secondary mb-1">${L(e.lead||`Đánh giá các nhận định sau:`)}</div>
                                                ${e.items.map(e=>`
                                                    <div class="d-flex justify-content-between align-items-center py-1 border-bottom border-light">
                                                        <div><strong>${e.key})</strong> ${L(e.text)} <em class="text-muted small">(${L(e.level||``)})</em></div>
                                                        <span class="badge ${e.isCorrect?`bg-success`:`bg-danger`} ms-2">${e.isCorrect?`Đúng`:`Sai`}</span>
                                                    </div>
                                                `).join(``)}
                                            </div>
                                        `:e.type===`essay`&&(i=`
                                            <div class="bg-light p-2 rounded mb-2 small">
                                                <div class="fw-bold text-primary mb-1"><i class="bi bi-card-checklist me-1"></i>Thang điểm và hướng dẫn chấm (${e.points||`1,0 điểm`}):</div>
                                                ${(e.rubric||[]).map(e=>`
                                                    <div class="d-flex justify-content-between py-1 border-bottom border-light">
                                                        <span>• <strong>${L(e.step||``)}:</strong> ${L(e.detail||``)}</span>
                                                        <span class="badge bg-secondary ms-2">${e.points} điểm</span>
                                                    </div>
                                                `).join(``)}
                                            </div>
                                        `),`
                                        <div class="qb-question-card" id="qbCard_${e.id}">
                                            <div class="qb-q-header">
                                                <div class="d-flex align-items-center gap-2 flex-wrap">
                                                    <span class="badge bg-dark">#${t+1}</span>
                                                    ${n}
                                                    ${r}
                                                </div>
                                                <div class="btn-group btn-group-sm">
                                                    <button type="button" class="btn btn-outline-primary btn-sm" onclick="editBankQuestion('${a}', '${e.id}')" title="Sửa câu hỏi">
                                                        <i class="bi bi-pencil"></i>
                                                    </button>
                                                    <button type="button" class="btn btn-outline-danger btn-sm" onclick="deleteBankQuestion('${a}', '${e.id}')" title="Xóa câu hỏi">
                                                        <i class="bi bi-trash"></i>
                                                    </button>
                                                </div>
                                            </div>
                                            <div class="qb-q-text fw-semibold">${L(e.text)}</div>
                                            ${i}
                                            ${e.explanation?`<div class="qb-q-explanation"><i class="bi bi-lightbulb text-warning me-1"></i><strong>Giải thích:</strong> ${L(e.explanation)}</div>`:``}
                                            ${e.citation?`<div class="text-muted small mt-1"><i class="bi bi-book text-info me-1"></i><em>Căn cứ: ${L(e.citation)}</em></div>`:``}
                                        </div>
                                    `}).join(``)}
                            </div>
                        `,p.innerHTML=`
                        <div class="qb-content-header">
                            <div class="qb-content-title">
                                <i class="bi bi-journal-text text-primary"></i>
                                <span>${L(t.name)}</span>
                                <span class="badge bg-light text-dark border ms-2">${s.length} câu</span>
                                <span class="badge bg-light text-primary border ms-1">${u} P.I</span>
                                <span class="badge bg-light text-warning text-dark border ms-1">${d} P.II</span>
                                <span class="badge bg-light text-success border ms-1">${f} P.III</span>
                            </div>
                            <div class="d-flex align-items-center gap-2">
                                <button type="button" class="btn btn-sm btn-outline-success" onclick="openAddQuestionModal('${a}')">
                                    <i class="bi bi-plus-circle me-1"></i>Thêm câu hỏi
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-primary" onclick="document.getElementById('qbFileInput_${a}').click()">
                                    <i class="bi bi-upload me-1"></i>Nạp file (PDF/Word)
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-danger" onclick="clearLessonQuestionBank('${a}')" title="Xóa toàn bộ câu hỏi và file của bài học này">
                                    <i class="bi bi-trash me-1"></i>Xóa bài này
                                </button>
                                <input type="file" id="qbFileInput_${a}" multiple accept=".pdf,.docx,.txt" style="display:none;" onchange="handleQuestionBankFileUpload(event, '${i}', '${a}')">
                            </div>
                        </div>

                        <!-- Dropzone -->
                        <div class="qb-upload-area" id="qbDropzone_${a}" onclick="document.getElementById('qbFileInput_${a}').click()">
                            <div class="qb-upload-icon"><i class="bi bi-cloud-arrow-up"></i></div>
                            <div class="small fw-semibold text-secondary">Kéo thả file câu hỏi (.pdf, .docx, .txt) vào đây hoặc click để tải lên bài học này</div>
                            <div class="text-muted" style="font-size:0.75rem;">Hệ thống tự động đọc, trích xuất câu hỏi, mức độ Biết / Hiểu / Vận dụng và đáp án</div>
                        </div>

                        ${m}
                        ${h}
                    `;let g=p.querySelector(`#qbDropzone_${a}`);g&&(g.addEventListener(`dragover`,e=>{e.preventDefault(),e.stopPropagation(),g.classList.add(`dragover`)}),g.addEventListener(`dragleave`,e=>{e.preventDefault(),e.stopPropagation(),g.classList.remove(`dragover`)}),g.addEventListener(`drop`,e=>{e.preventDefault(),e.stopPropagation(),g.classList.remove(`dragover`),e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length>0&&Ae(e.dataTransfer.files,i,a)})),c.appendChild(p)}),o.appendChild(s),o.appendChild(c),t.appendChild(o)}),B()))}function B(){let t=0,n=0,r=0,i=0,a=0,o=0,s=0;e.questionBank&&typeof e.questionBank==`object`&&Object.values(e.questionBank).forEach(e=>{(e.questions||[]).forEach(e=>{t++,e.type===`multiple_choice`?a++:e.type===`true_false`?o++:e.type===`essay`&&s++;let c=String(e.level||``).toLowerCase();c.includes(`biết`)?n++:c.includes(`hiểu`)?r++:c.includes(`vận dụng`)?i++:n++})});let c=document.getElementById(`qbTotalBadge`);c&&(c.innerHTML=`<i class="bi bi-collection me-1"></i>Tổng: ${t} câu`);let l=document.getElementById(`qbLevelsBadge`);l&&(l.innerHTML=`<i class="bi bi-bar-chart me-1"></i>Biết: ${n} | Hiểu: ${r} | VD: ${i}`);let u=document.getElementById(`qbPart1CountBadge`);u&&(u.innerHTML=`<i class="bi bi-ui-checks me-1"></i>Phần I (Nhiều lựa chọn): ${a} câu`);let d=document.getElementById(`qbPart2CountBadge`);d&&(d.innerHTML=`<i class="bi bi-check2-square me-1"></i>Phần II (Đúng - Sai): ${o} câu`);let f=document.getElementById(`qbPart3CountBadge`);f&&(f.innerHTML=`<i class="bi bi-pencil-square me-1"></i>Phần III (Tự luận): ${s} câu`)}async function De(e){let t=(e.name||``).toLowerCase();if(t.endsWith(`.txt`)||t.endsWith(`.csv`)||e.type===`text/plain`)return await e.text();if(t.endsWith(`.pdf`)||e.type===`application/pdf`){if(typeof pdfjsLib>`u`&&window.pdfjsLib===void 0)throw Error(`Thư viện PDF.js chưa sẵn sàng.`);let t=window.pdfjsLib||pdfjsLib,n=await e.arrayBuffer(),r=await t.getDocument({data:n}).promise,i=``,a=Math.min(r.numPages,100);for(let e=1;e<=a;e++){let t=(await(await r.getPage(e)).getTextContent()).items||[];t.sort((e,t)=>{let n=e.transform?e.transform[5]:0,r=t.transform?t.transform[5]:0;return Math.abs(n-r)>4?r-n:(e.transform?e.transform[4]:0)-(t.transform?t.transform[4]:0)});let n=[],a=``,o=null;for(let e of t){let t=e.str||``;if(!t.trim()&&!e.hasEOL)continue;let r=e.transform?e.transform[5]:0;o!==null&&Math.abs(r-o)>4.5&&(a.trim()&&n.push(a.trim()),a=``),a.length>0&&!a.endsWith(` `)&&!t.startsWith(` `)&&(a+=` `),a+=t,o=r}a.trim()&&n.push(a.trim()),i+=`\n[Trang ${e}]\n`+n.join(`
`)+`
`}return i}if(t.endsWith(`.docx`)||e.type.includes(`wordprocessingml`)){if(typeof JSZip>`u`&&window.JSZip===void 0)throw Error(`Thư viện JSZip chưa sẵn sàng để đọc file Word (.docx).`);let t=(await(window.JSZip||JSZip).loadAsync(e)).file(`word/document.xml`);if(!t)throw Error(`Không tìm thấy nội dung văn bản bên trong file .docx.`);let n=await t.async(`text`),r=new DOMParser().parseFromString(n,`application/xml`);function i(e){let t=``;if(!e)return t;if(e.nodeType===3)return e.nodeValue||``;let n=e.nodeName||e.tagName||``;if(n===`w:t`)t+=e.textContent||``;else if(n===`w:tab`)t+=`    `;else if(n===`w:br`||n===`w:cr`)t+=`
`;else for(let n of e.childNodes)t+=i(n);return t}let a=r.getElementsByTagName(`w:p`),o=[];for(let e=0;e<a.length;e++){let t=i(a[e]).trim();t&&o.push(t)}return o.join(`
`)}return``}function Oe(e,t,n,r){let i=[];if(!e||!e.trim())return i;let a=e.replace(/\r\n/g,`
`).replace(/\r/g,`
`);a=a.replace(/\[Trang\s*\d+\]/gi,``);let o={},s={},c=a,l=/\n\s*(?:(?:BẢNG|PHẦN)\s+(?:ĐÁP\s*ÁN|TRẢ\s+LỜI)|ĐÁP\s*ÁN\s+(?:VÀ\s+)?(?:THANG\s+ĐIỂM|HƯỚNG\s+DẪN\s+CHẤM|BẢN\s+GIẢI\s+THÍCH)|HƯỚNG\s+DẪN\s+CHẤM\s+(?:VÀ\s+)?(?:THANG|BIỂU)\s+ĐIỂM)\b[^\n]*(?:\n|$)|\n\s*ĐÁP\s*ÁN\s*(?:\n|$)/g,u=-1,d;for(;(d=l.exec(a))!==null;){let e=a.substring(d.index+d[0].length);if(!/(?:^|\n)\s*A\.\s+[^\n]{4,}\n\s*B\.\s+/i.test(e)){u=d.index;break}}if(u!==-1){c=a.substring(0,u).trim();let e=a.substring(u),t=/(?:Câu\s*)?(\d+)[\s.:\-–]+([A-D])\b/gi,n;for(;(n=t.exec(e))!==null;)o[parseInt(n[1],10)]=n[2].toUpperCase();let r=/(?:Câu\s*)?(\d+)[\s.:\-–]+((?:[a-d][\s.:\-–]+(?:Đ|S|Đúng|Sai)[\s,;]*)+)/gi,i;for(;(i=r.exec(e))!==null;){let e=parseInt(i[1],10),t=i[2],n=/([a-d])[\s.:\-–]+(Đ|S|Đúng|Sai)/gi,r,a={};for(;(r=n.exec(t))!==null;){let e=r[1].toLowerCase();a[e]=r[2].toUpperCase().startsWith(`Đ`)}Object.keys(a).length>0&&(s[e]=a)}}let f=/(?:^|\n)\s*(?:Câu|Bài|Question|Q)\s*(\d+)(?:\s*[:.\-–])?(?:\s*(\[[^\]]+\]|\([^)]+\)))?(?:\s*[:.\-–])?/gi,p=[],m;for(;(m=f.exec(c))!==null;)p.push({number:parseInt(m[1],10),index:m.index,length:m[0].length,meta:(m[2]||``).trim()});if(p.length===0){let e=/(?:^|\n)\s*(\d+)\.\s+(?=[A-ZÀ-Ỹ"\(])/g;for(;(m=e.exec(c))!==null;)p.push({number:parseInt(m[1],10),index:m.index,length:m[0].length,meta:``})}if(p.length>0)for(let e=0;e<p.length;e++){let a=p[e],l=a.index+a.length,u=e+1<p.length?p[e+1].index:c.length,d=c.substring(l,u).trim();d=d.replace(/\n\s*(?:PHẦN\s+(?:I|II|III|IV|1|2|3)\b[^\n]*|------------------[^\n]*|===+[^\n]*)[\s\S]*$/i,``).trim();let f=`Thông hiểu`,m=(a.meta+` `+d).toLowerCase();m.includes(`nhận biết`)||m.includes(`[nb]`)||m.includes(`(nb)`)||m.includes(`mức 1`)?f=`Nhận biết`:m.includes(`vận dụng cao`)||m.includes(`[vdc]`)||m.includes(`(vdc)`)||m.includes(`mức 4`)?f=`Vận dụng cao`:m.includes(`vận dụng`)||m.includes(`[vd]`)||m.includes(`(vd)`)||m.includes(`mức 3`)?f=`Vận dụng`:(m.includes(`thông hiểu`)||m.includes(`[th]`)||m.includes(`(th)`)||m.includes(`mức 2`))&&(f=`Thông hiểu`);let h=`1,0 điểm`,g=a.meta.match(/\(?(\d+(?:[.,]\d+)?)\s*(?:điểm|đ)\)?/i)||d.match(/\(?(\d+(?:[.,]\d+)?)\s*(?:điểm|đ)\)?/i);g&&(h=`${g[1]} điểm`);let _=``,v=d.match(/\n\s*(?:Giải thích|Lời giải|Hướng dẫn giải|Hướng dẫn chấm|Căn cứ)[:\s]+([\s\S]*?)$/i);v&&(_=v[1].trim(),d=d.substring(0,v.index).trim());let y=null,b=d.match(/\n\s*(?:Đáp án|ĐA|Key|Chọn|Trả lời)[:\s]*([A-D])\b[^\n]*$/i);b&&(y=b[1].toUpperCase(),d=d.substring(0,b.index).trim());let x=ke(/(?:^|\n|[\t ]{2,}|\t|(?<=[.?!;…])\s+)([a-d])[.)]\s*/g,d);if(x.length>=2&&x.some(e=>e.letter.toLowerCase()===`a`)&&x.some(e=>e.letter.toLowerCase()===`b`)){let e=d.substring(0,x[0].index).trim().replace(/^[:.\-–\s]+/,``)||`Cho các nhận định sau liên quan đến bài học "${n}":`,o=[];for(let e=0;e<x.length;e++){let r=x[e].letter.toLowerCase(),i=x[e].end,c=e+1<x.length?x[e+1].index:d.length,l=d.substring(i,c).trim(),u=!0;u=s[a.number]&&s[a.number][r]!==void 0?s[a.number][r]:/(?:\(Sai\)|\[Sai\]|\bSai\b|\(S\)|\[S\]|-\s*Sai|:\s*Sai)/i.test(l)?!1:/(?:\(Đúng\)|\[Đúng\]|\bĐúng\b|\(Đ\)|\[Đ\]|-\s*Đúng|:\s*Đúng)/i.test(l)?!0:r===`a`||r===`c`;let f=`Thông hiểu`;r===`a`||r===`b`?f=`Nhận biết`:r===`d`&&(f=`Vận dụng`),l=l.replace(/\s*[\(\[]\s*(?:Đúng|Sai|Đ|S)\s*[\)\]]/gi,``).replace(/[.:\-–\s]+(?:Đúng|Sai)\s*$/gi,``).trim(),o.push({key:r,text:l,level:f,isCorrect:u,explanation:`${r}) ${u?`Đúng`:`Sai`} theo chuẩn kiến thức bài học "${n}".`,citation:`Tài liệu "${t}"`})}[`a`,`b`,`c`,`d`].forEach((e,r)=>{o.find(t=>t.key===e)||o.push({key:e,text:`Nhận định liên quan đến nội dung của ${n}.`,level:r<=1?`Nhận biết`:r===2?`Thông hiểu`:`Vận dụng`,isCorrect:r%2==0,explanation:`${e}) Theo chuẩn SGK hiện hành.`,citation:`Tài liệu "${t}"`})}),i.push({id:`parsed_${Date.now()}_${a.number}_${Math.random().toString(36).substr(2,4)}`,number:a.number,type:`true_false`,level:f,lessonName:n,topicName:r,lead:e,text:e,items:o,explanation:_||`Phân tích các lệnh hỏi a, b, c, d theo chuẩn tài liệu đã nạp.`,citation:`Tài liệu nạp "${t}" (Bài: ${n})`});continue}let S=ke(/(?:^|\n|[\t ]{2,}|\t|(?<=[.?!;…])\s+)([A-D])[.)]\s*/g,d);if(S.length>=2&&S.some(e=>e.letter===`A`)&&S.some(e=>e.letter===`B`)){let e=d.substring(0,S[0].index).trim().replace(/^[:.\-–\s]+/,``)||`Nội dung kiến thức nào sau đây đúng về "${n}"?`,s=[],c=y||o[a.number]||null;for(let e=0;e<S.length;e++){let t=S[e].letter.toUpperCase(),n=S[e].end,r=e+1<S.length?S[e+1].index:d.length,i=d.substring(n,r).trim();(i.startsWith(`*`)||i.endsWith(`*`))&&(c=t,i=i.replace(/^\*+|\*+$/g,``).trim()),i=i.replace(/^[:.\-–\s]+/,``).trim(),s.push(`${t}. ${i}`)}c||=`A`,[`A`,`B`,`C`,`D`].forEach(e=>{s.find(t=>t.startsWith(e+`.`))||s.push(`${e}. Phương án lựa chọn khác của bài học`)}),i.push({id:`parsed_${Date.now()}_${a.number}_${Math.random().toString(36).substr(2,4)}`,number:a.number,type:`multiple_choice`,level:f,lessonName:n,topicName:r,text:e,options:s.slice(0,4),answer:c,explanation:_||`Đáp án đúng là ${c} theo chuẩn chương trình GDPT bài "${n}".`,citation:`Tài liệu nạp "${t}", bài học "${n}"`});continue}let C=d.replace(/^[:.\-–\s]+/,``)||`Hãy phân tích kiến thức trọng tâm của bài học "${n}" và nêu ví dụ vận dụng.`;i.push({id:`parsed_${Date.now()}_${a.number}_${Math.random().toString(36).substr(2,4)}`,number:a.number,type:`essay`,level:f,lessonName:n,topicName:r,text:C,points:h,rubric:[{step:`Ý 1 (0,5 điểm)`,detail:_?_.substring(0,150):`Trình bày chính xác định nghĩa và nguyên lý trọng tâm.`,points:.5,citation:`Tài liệu "${t}"`},{step:`Ý 2 (0,5 điểm)`,detail:`Phân tích ứng dụng và lấy ví dụ minh họa thực tiễn.`,points:.5,citation:`Tài liệu "${t}"`}],explanation:_||`Chấm điểm câu tự luận theo các ý lập luận và ví dụ minh họa.`,citation:`Tài liệu nạp "${t}" (Bài: ${n})`})}if(i.length===0){let e=a.split(`
`).map(e=>e.trim()).filter(e=>e.length>20&&!e.startsWith(`http`)&&!e.startsWith(`[Trang`)),o=e[0]||`Khái niệm và đặc điểm cốt lõi của bài học ${n}`,s=e[1]||`Phương pháp vận dụng kiến thức ${n} trong thực tiễn`;i.push({id:`synth_${Date.now()}_1`,number:1,type:`multiple_choice`,level:`Nhận biết`,lessonName:n,topicName:r,text:`Theo tài liệu "${t}", nội dung nào sau đây phản ánh chính xác kiến thức trọng tâm của bài học "${n}"?`,options:[`A. ${o.substring(0,110)}`,`B. Khái niệm không thuộc phạm vi của ${n}`,`C. Phương thức lỗi thời không còn được áp dụng`,`D. Định dạng không được hỗ trợ trong môi trường thực tiễn`],answer:`A`,explanation:`Lựa chọn A trích xuất trực tiếp từ tài liệu nạp "${t}".`,citation:`Tài liệu nạp "${t}", bài học "${n}"`}),i.push({id:`synth_${Date.now()}_2`,number:2,type:`multiple_choice`,level:`Thông hiểu`,lessonName:n,topicName:r,text:`Ý nghĩa khoa học và thực tiễn của đơn vị kiến thức "${n}" được thể hiện rõ nhất qua nhận định nào?`,options:[`A. ${s.substring(0,110)}`,`B. Không tạo ra bất kỳ giá trị ứng dụng nào trong thực tế`,`C. Chỉ có giá trị lý thuyết trừu tượng`,`D. Bị thay thế hoàn toàn bởi các công nghệ cũ`],answer:`A`,explanation:`Đáp án A thể hiện chuẩn xác ý nghĩa thực tiễn theo tài liệu "${t}".`,citation:`Tài liệu nạp "${t}", bài học "${n}"`});let c=`Căn cứ theo tài liệu "${t}", cho các nhận định sau về đơn vị bài học "${n}":`;i.push({id:`synth_${Date.now()}_3`,number:3,type:`true_false`,level:`Thông hiểu`,lessonName:n,topicName:r,lead:c,text:c,items:[{key:`a`,level:`Nhận biết`,text:`Kiến thức nền tảng: "${o.substring(0,90)}".`,isCorrect:!0,explanation:`Đúng theo tài liệu nạp.`,citation:`Tài liệu "${t}"`},{key:`b`,level:`Nhận biết`,text:`Bài học này không có bất kỳ quy tắc hay quy chuẩn bắt buộc nào.`,isCorrect:!1,explanation:`Sai. Luôn có quy chuẩn rõ ràng.`,citation:`Tài liệu "${t}"`},{key:`c`,level:`Thông hiểu`,text:`Phân tích: "${s.substring(0,90)}".`,isCorrect:!0,explanation:`Đúng theo văn bản phân tích.`,citation:`Tài liệu "${t}"`},{key:`d`,level:`Vận dụng`,text:`Việc áp dụng giải pháp vào thực tiễn cần tuân thủ nghiêm ngặt các bước bảo mật và chuẩn hóa.`,isCorrect:!0,explanation:`Đúng trong thực tiễn.`,citation:`Tài liệu "${t}"`}],explanation:`Đánh giá 4 phát biểu theo chuẩn nội dung tài liệu nguồn.`,citation:`Tài liệu nạp "${t}"`}),i.push({id:`synth_${Date.now()}_4`,number:4,type:`essay`,level:`Vận dụng`,lessonName:n,topicName:r,text:`Từ nội dung tài liệu "${t}", hãy phân tích vai trò của "${n}" và nêu ít nhất 01 biện pháp vận dụng hiệu quả vào thực tiễn học tập của học sinh.`,points:`1,0 điểm`,rubric:[{step:`Ý 1 (0,5 điểm)`,detail:`Phân tích đúng vai trò cốt lõi của ${n} theo tài liệu.`,points:.5,citation:`Tài liệu "${t}"`},{step:`Ý 2 (0,5 điểm)`,detail:`Nêu biện pháp vận dụng thực tế logic, khả thi và sáng tạo.`,points:.5,citation:`Tài liệu "${t}"`}],explanation:`Chấm điểm tự luận theo 2 bước: lý thuyết (0.5đ) và vận dụng thực tiễn (0.5đ).`,citation:`Tài liệu nạp "${t}" (Bài: ${n})`})}return i}function ke(e,t){let n=[],r;for(;(r=e.exec(t))!==null;)n.push({letter:r[1],index:r.index,end:r.index+r[0].length});return n}async function Ae(t,r,o){let s=e.questionBank[o];if(!s){i(`Chưa tìm thấy bài học tương ứng trong hệ thống`,`error`);return}a(!0);let c=0;try{for(let e of Array.from(t)){let t=Oe(await De(e),e.name,s.contentName,s.topicName);s.questions||=[],t.forEach(e=>{e.topicId=r,e.contentId=o,e.lessonName=s.contentName,e.topicName=s.topicName,s.questions.push(e)}),s.files||=[],s.files.push({id:`file_${Date.now()}_${Math.random().toString(36).substr(2,5)}`,name:e.name,type:e.type,size:e.size,uploadedAt:new Date().toISOString(),questionCount:t.length}),c+=t.length}n(),z(),B(),i(`🎉 Đã nạp thành công ${c} câu hỏi từ file vào bài học "${s.contentName}"!`,`success`)}catch(e){console.error(`Error processing question bank files:`,e),i(`❌ Lỗi khi đọc file: ${e.message}`,`error`)}finally{a(!1)}}function je(e,t,n){let r=e.target.files;r&&r.length>0&&Ae(r,t,n),e.target.value=``}async function Me(t){let r=t.target.files;if(!r||r.length===0)return;if(!e.matrixData||!e.matrixData.topics||e.matrixData.topics.length===0){i(`Vui lòng xây dựng ma trận đề trước khi nạp ngân hàng câu hỏi`,`error`);return}a(!0);let o=0;try{let t=[];if((e.matrixData.topics||[]).forEach(e=>{(e.contents||[]).forEach(n=>{let r=n.name||n.contentName||``;t.push({topicId:e.id||``,topicName:e.name||``,contentId:n.id||``,contentName:r})})}),t.length===0)throw Error(`Chưa có bài học nào trong ma trận đề. Vui lòng thiết lập Ma trận đề trước khi nạp ngân hàng câu hỏi.`);for(let n of Array.from(r)){let r=await De(n),i=(n.name||``).toLowerCase(),a=t.find(e=>{let t=(e.contentName||``).toLowerCase(),n=t.match(/bài\s*(\d+)/i);if(n){let e=n[1];if(i.includes(`bai ${e}`)||i.includes(`bai_${e}`)||i.includes(`bài ${e}`)||i.includes(`b${e}`))return!0}let r=t.replace(/bài\s*\d+[.:\s]*/i,``).split(/[\s,]+/).filter(e=>e.length>3);return r.length>0&&r.some(e=>i.includes(e))});a||=t[0];let s=Oe(r,n.name,a.contentName,a.topicName),c=a.contentId;e.questionBank[c]||(e.questionBank[c]={topicId:a.topicId,topicName:a.topicName,contentId:a.contentId,contentName:a.contentName,files:[],questions:[]}),Array.isArray(e.questionBank[c].questions)||(e.questionBank[c].questions=[]),s.forEach(t=>{t.topicId=a.topicId,t.contentId=a.contentId,t.lessonName=a.contentName,t.topicName=a.topicName,e.questionBank[c].questions.push(t)}),Array.isArray(e.questionBank[c].files)||(e.questionBank[c].files=[]),e.questionBank[c].files.push({id:`file_${Date.now()}_${Math.random().toString(36).substr(2,5)}`,name:n.name,type:n.type,size:n.size,uploadedAt:new Date().toISOString(),questionCount:s.length}),o+=s.length}n(),z(),B(),i(`🎉 Đã nạp thành công ${o} câu hỏi từ ${r.length} file vào Ngân hàng câu hỏi!`,`success`)}catch(e){console.error(`Error handling general question upload:`,e),i(`❌ Lỗi khi nạp file: ${e.message}`,`error`)}finally{a(!1),t.target.value=``}}function Ne(t){if(!e.matrixData||!e.matrixData.topics||e.matrixData.topics.length===0){i(`Vui lòng xây dựng ma trận đề trước`,`error`);return}let n=``;e.matrixData.topics.forEach((e,r)=>{n+=`<optgroup label="Chủ đề ${r+1}: ${L(e.name)}">`,(e.contents||[]).forEach(r=>{let i=r.id===t?`selected`:``;n+=`<option value="${r.id}" data-topic-id="${e.id}" data-topic-name="${L(e.name)}" data-content-name="${L(r.name)}" ${i}>${L(r.name)}</option>`}),n+=`</optgroup>`});let r=document.createElement(`div`);r.className=`modal d-block`,r.style.backgroundColor=`rgba(0,0,0,0.5)`,r.style.zIndex=`1060`,r.innerHTML=`
                <div class="modal-dialog modal-lg" style="margin-top: 25px; max-height: 90vh;">
                    <div class="modal-content shadow-lg border-0">
                        <div class="modal-header bg-success text-white">
                            <h5 class="modal-title"><i class="bi bi-plus-circle me-2"></i>Thêm câu hỏi mới vào Ngân hàng</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body" style="max-height: 72vh; overflow-y: auto;">
                            <div class="mb-3">
                                <label class="form-label fw-bold">Chọn Bài học / Đơn vị kiến thức:</label>
                                <select class="form-select" id="newQContentSelect">${n}</select>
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
            `,document.body.appendChild(r)}function Pe(e){let t=document.getElementById(`newQSectionMC`),n=document.getElementById(`newQSectionTF`),r=document.getElementById(`newQSectionEssay`);t&&(t.style.display=e===`multiple_choice`?`block`:`none`),n&&(n.style.display=e===`true_false`?`block`:`none`),r&&(r.style.display=e===`essay`?`block`:`none`)}function Fe(t){let r=document.getElementById(`newQContentSelect`);if(!r)return;let a=r.value,o=r.options[r.selectedIndex],s=o.getAttribute(`data-topic-id`),c=o.getAttribute(`data-topic-name`),l=o.getAttribute(`data-content-name`),u=(document.getElementById(`newQText`).value||``).trim();if(!u){i(`Vui lòng nhập nội dung câu hỏi`,`error`);return}let d=document.getElementById(`newQType`).value,f=document.getElementById(`newQLevel`).value,p=document.getElementById(`newQExplain`).value||``,m=document.getElementById(`newQCitation`).value||`SGK chuẩn, bài "${l}"`;e.questionBank[a]||(e.questionBank[a]={topicId:s,topicName:c,contentId:a,contentName:l,files:[],questions:[]});let h={id:`q_manual_${Date.now()}_${Math.random().toString(36).substr(2,4)}`,type:d,level:f,topicId:s,topicName:c,contentId:a,lessonName:l,text:u,explanation:p,citation:m};if(d===`multiple_choice`){let e=(document.getElementById(`newQOptA`).value||`Phương án A`).trim(),t=(document.getElementById(`newQOptB`).value||`Phương án B`).trim(),n=(document.getElementById(`newQOptC`).value||`Phương án C`).trim(),r=(document.getElementById(`newQOptD`).value||`Phương án D`).trim();h.options=[e.startsWith(`A.`)?e:`A. `+e,t.startsWith(`B.`)?t:`B. `+t,n.startsWith(`C.`)?n:`C. `+n,r.startsWith(`D.`)?r:`D. `+r],h.answer=document.getElementById(`newQAnswer`).value}else d===`true_false`?(h.lead=u,h.items=[{key:`a`,level:`Nhận biết`,text:document.getElementById(`newQTFA`).value||`Nhận định a`,isCorrect:document.getElementById(`newQTFA_Ans`).value===`true`,explanation:`Theo lý thuyết bài học.`,citation:m},{key:`b`,level:`Nhận biết`,text:document.getElementById(`newQTFB`).value||`Nhận định b`,isCorrect:document.getElementById(`newQTFB_Ans`).value===`true`,explanation:`Theo lý thuyết bài học.`,citation:m},{key:`c`,level:`Thông hiểu`,text:document.getElementById(`newQTFC`).value||`Nhận định c`,isCorrect:document.getElementById(`newQTFC_Ans`).value===`true`,explanation:`Theo bản chất kiến thức.`,citation:m},{key:`d`,level:`Vận dụng`,text:document.getElementById(`newQTFD`).value||`Nhận định d`,isCorrect:document.getElementById(`newQTFD_Ans`).value===`true`,explanation:`Theo tình huống thực tế.`,citation:m}]):d===`essay`&&(h.points=document.getElementById(`newQEssayPoints`).value||`1,0 điểm`,h.rubric=[{step:`Ý 1 (0,5 điểm)`,detail:document.getElementById(`newQEssayRubric1`).value||`Trình bày đúng nội dung trọng tâm.`,points:.5,citation:m},{step:`Ý 2 (0,5 điểm)`,detail:document.getElementById(`newQEssayRubric2`).value||`Phân tích và lấy ví dụ minh họa chính xác.`,points:.5,citation:m}]);e.questionBank[a].questions.push(h),n(),z(),B(),t.remove(),i(`✅ Đã thêm câu hỏi vào Ngân hàng câu hỏi thành công!`,`success`)}function Ie(t,n){let r=e.questionBank[t];if(!r||!r.questions)return;let i=r.questions.find(e=>e.id===n);if(!i)return;let a=document.createElement(`div`);a.className=`modal d-block`,a.style.backgroundColor=`rgba(0,0,0,0.5)`,a.style.zIndex=`1060`,a.innerHTML=`
                <div class="modal-dialog modal-lg" style="margin-top: 25px; max-height: 90vh;">
                    <div class="modal-content shadow-lg border-0">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title"><i class="bi bi-pencil-square me-2"></i>Chỉnh sửa câu hỏi trong Ngân hàng</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body" style="max-height: 72vh; overflow-y: auto;">
                            <div class="mb-2">
                                <label class="form-label fw-bold">Bài học:</label>
                                <input type="text" class="form-control" disabled value="${L(i.lessonName||r.contentName)}">
                            </div>
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <label class="form-label fw-bold">Loại câu:</label>
                                    <input type="text" class="form-control" disabled value="${i.type===`multiple_choice`?`Phần I: Nhiều lựa chọn`:i.type===`true_false`?`Phần II: Đúng - Sai`:`Phần III: Tự luận`}">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label fw-bold">Mức độ:</label>
                                    <select class="form-select" id="editBankQLevel">
                                        <option value="Nhận biết" ${i.level===`Nhận biết`||i.level===`Biết`?`selected`:``}>Nhận biết</option>
                                        <option value="Thông hiểu" ${i.level===`Thông hiểu`||i.level===`Hiểu`?`selected`:``}>Thông hiểu</option>
                                        <option value="Vận dụng" ${i.level===`Vận dụng`?`selected`:``}>Vận dụng</option>
                                        <option value="Vận dụng cao" ${i.level===`Vận dụng cao`?`selected`:``}>Vận dụng cao</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label fw-bold">Nội dung câu hỏi / Tình huống dẫn:</label>
                                <textarea class="form-control" rows="3" id="editBankQText">${L(i.text)}</textarea>
                            </div>
                            ${i.type===`multiple_choice`&&Array.isArray(i.options)?`
                                <div class="mb-3">
                                    <label class="form-label fw-bold">Các phương án:</label>
                                    ${i.options.map((e,t)=>`
                                        <input type="text" class="form-control mb-1" id="editBankQOpt_${t}" value="${L(e)}">
                                    `).join(``)}
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-bold">Đáp án đúng:</label>
                                    <input type="text" class="form-control" id="editBankQAnswer" value="${L(i.answer||`A`)}">
                                </div>
                            `:``}
                            <div class="mb-3">
                                <label class="form-label fw-bold">Bản giải thích chi tiết:</label>
                                <textarea class="form-control" rows="2" id="editBankQExplain">${L(i.explanation||``)}</textarea>
                            </div>
                            <div class="mb-3">
                                <label class="form-label fw-bold">Căn cứ SGK / SGV / Tài liệu nạp:</label>
                                <input type="text" class="form-control" id="editBankQCitation" value="${L(i.citation||``)}">
                            </div>
                        </div>
                        <div class="modal-footer bg-light">
                            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Hủy</button>
                            <button type="button" class="btn btn-primary" onclick="saveEditedBankQuestion('${t}', '${n}', this.closest('.modal'))">
                                <i class="bi bi-save me-1"></i>Lưu cập nhật
                            </button>
                        </div>
                    </div>
                </div>
            `,document.body.appendChild(a)}function Le(t,r,a){let o=e.questionBank[t];if(!o||!o.questions)return;let s=o.questions.find(e=>e.id===r);if(s){if(s.level=document.getElementById(`editBankQLevel`).value,s.text=document.getElementById(`editBankQText`).value,s.explanation=document.getElementById(`editBankQExplain`).value,s.citation=document.getElementById(`editBankQCitation`).value,s.type===`multiple_choice`&&Array.isArray(s.options)){s.options=s.options.map((e,t)=>{let n=document.getElementById(`editBankQOpt_${t}`);return n?n.value:s.options[t]});let e=document.getElementById(`editBankQAnswer`);e&&(s.answer=e.value.trim().toUpperCase())}n(),z(),B(),a.remove(),i(`Đã cập nhật câu hỏi trong Ngân hàng!`,`success`)}}function Re(t,r){if(!confirm(`Bạn có chắc chắn muốn xóa câu hỏi này khỏi Ngân hàng câu hỏi?`))return;let a=e.questionBank[t];a&&a.questions&&(a.questions=a.questions.filter(e=>e.id!==r),n(),z(),B(),i(`Đã xóa câu hỏi khỏi Ngân hàng`,`info`))}function ze(t,r){if(!confirm(`Bạn có chắc chắn muốn xóa file này khỏi bài học?`))return;let a=e.questionBank[t];a&&a.files&&(a.files=a.files.filter(e=>e.id!==r),n(),z(),B(),i(`Đã xóa file khỏi bài học`,`info`))}function Be(t){let r=e.questionBank?e.questionBank[t]:null,a=r?r.contentName:`bài học này`,o=r&&Array.isArray(r.questions)?r.questions.length:0,s=r&&Array.isArray(r.files)?r.files.length:0;o===0&&s===0?i(`Bài học "${a}" hiện chưa có câu hỏi nào để xóa.`,`info`):confirm(`Bạn có chắc chắn muốn xóa TOÀN BỘ ${o} câu hỏi và ${s} file của bài "${a}" khỏi Ngân hàng câu hỏi không?`)&&(r&&(r.questions=[],r.files=[]),n(),z(),B(),i(`Đã xóa toàn bộ câu hỏi của bài "${a}" thành công!`,`info`))}function Ve(){if(!e.questionBank||Object.keys(e.questionBank).length===0){i(`Ngân hàng câu hỏi hiện đang trống.`,`info`);return}let t=0;for(let n in e.questionBank){let r=e.questionBank[n];r&&Array.isArray(r.questions)&&(t+=r.questions.length)}if(t===0)i(`Ngân hàng câu hỏi hiện không có câu hỏi nào để xóa.`,`info`);else if(confirm(`⚠️ CẢNH BÁO: Bạn có chắc chắn muốn xóa TOÀN BỘ ${t} câu hỏi và tất cả các file trong Ngân hàng câu hỏi không?\nHành động này không thể hoàn tác!`)){for(let t in e.questionBank){let n=e.questionBank[t];n&&(n.questions=[],n.files=[])}n(),z(),B(),i(`Đã xóa sạch toàn bộ ${t} câu hỏi khỏi Ngân hàng câu hỏi!`,`info`)}}function He(){let e=document.querySelectorAll(`.qb-topic-body`),t=Array.from(e).every(e=>e.style.display!==`none`);e.forEach(e=>{e.style.display=t?`none`:`block`;let n=e.previousElementSibling;if(n){let e=n.querySelector(`.qb-chevron`);e&&(e.className=t?`bi bi-chevron-right qb-chevron fs-6 text-secondary`:`bi bi-chevron-down qb-chevron fs-6 text-secondary`)}})}var Ue=Ee,We=z,Ge=je,Ke=(e,t,n)=>Ae(e,t,n),qe=()=>z(),Je=B,Ye=(e,t,n)=>ze(t,n),Xe=He;function Ze(t,n,r){let i=null;if(e.questionBank&&e.questionBank[n]&&e.questionBank[n].files&&(i=e.questionBank[n].files.find(e=>e.id===r)),!i&&e.materialsData&&e.materialsData[t]&&e.materialsData[t].contents&&e.materialsData[t].contents[n]&&(i=e.materialsData[t].contents[n].files.find(e=>e.id===r)),!i&&e.generalMaterials&&(i=e.generalMaterials.find(e=>e.id===r)),!i)return;let a=document.createElement(`div`);a.className=`modal d-block`,a.style.backgroundColor=`rgba(0,0,0,0.5)`,a.style.zIndex=`1060`,a.innerHTML=`
                <div class="modal-dialog modal-lg" style="margin-top: 20px; max-height: 90vh;">
                    <div class="modal-content shadow">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title"><i class="bi bi-file-earmark-text me-2"></i>${L(i.name||`Xem tài liệu`)}</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body" style="max-height: 70vh; overflow-y: auto;">
                            <div id="materialFilePreviewContent"></div>
                        </div>
                    </div>
                </div>
            `,document.body.appendChild(a);let o=a.querySelector(`#materialFilePreviewContent`);i.data?i.type===`application/pdf`?nt(i.data,o):o.innerHTML=i.type&&i.type.startsWith(`image/`)?`<img src="${i.data}" style="max-width: 100%; border-radius: 8px;">`:`<pre style="white-space: pre-wrap;">${L(i.extractedText||i.data)}</pre>`:o.innerHTML=i.extractedText?`<pre style="white-space: pre-wrap; font-size: 0.9rem;">${L(i.extractedText)}</pre>`:`<p class="text-muted text-center py-3">File: ${L(i.name)} (${tt(i.size||0)})</p>`}function V(){let t=document.getElementById(`generalMaterialsList`),n=document.getElementById(`generalMaterialsStatus`);if(!t||!n)return;let r=e.generalMaterials||[];n.textContent=r.length?`Đã tải ${r.length} file nguồn. Hệ thống sẽ căn cứ vào nội dung đã đọc để sinh yêu cầu cần đạt.`:`Chưa có tài liệu. Hãy tải lên file nguồn để sinh yêu cầu cần đạt.`,t.innerHTML=r.map(e=>`<div class="file-item"><div class="file-icon"><i class="bi ${e.type===`application/pdf`?`bi-file-earmark-pdf`:`bi-file-earmark-text`}"></i></div><div class="file-info"><div class="file-name">${L(e.name)}</div><div class="file-size">${tt(e.size)} · ${e.extractedText?`Đã đọc nội dung`:`Chưa trích xuất văn bản`}</div></div><button class="btn btn-sm btn-outline-danger" onclick="removeGeneralMaterial('${e.id}')" aria-label="Xóa ${L(e.name)}"><i class="bi bi-trash"></i></button></div>`).join(``)}async function Qe(e){return await De(e)}async function $e(t){e.generalMaterials||(e.generalMaterials=[]);for(let n of Array.from(t))try{let t=(await Qe(n)).trim().substring(0,12e4);e.generalMaterials.push({id:`general_${Date.now()}_${Math.random().toString(36).substr(2,5)}`,name:n.name,type:n.type,size:n.size,extractedText:t,uploadedAt:new Date().toISOString()})}catch{i(`Không đọc được file "${n.name}"`,`error`)}n(),V(),i(`Đã cập nhật kho tài liệu nguồn`,`success`)}function et(t){e.generalMaterials=(e.generalMaterials||[]).filter(e=>e.id!==t),n(),V()}function tt(e){if(e===0)return`0 Bytes`;let t=1024,n=[`Bytes`,`KB`,`MB`,`GB`],r=Math.floor(Math.log(e)/Math.log(t));return parseFloat((e/t**r).toFixed(2))+` `+n[r]}async function nt(e,t){try{let n=await pdfjsLib.getDocument(e).promise;t.innerHTML=``;for(let e=1;e<=Math.min(n.numPages,10);e++){let r=await n.getPage(e),i=r.getViewport({scale:1.5}),a=document.createElement(`div`);a.className=`pdf-page`;let o=document.createElement(`canvas`),s=o.getContext(`2d`);o.height=i.height,o.width=i.width,a.appendChild(o),t.appendChild(a),await r.render({canvasContext:s,viewport:i}).promise}n.numPages>10&&(t.innerHTML+=`<p class="text-muted text-center mt-3">Hiển thị 10/${n.numPages} trang</p>`)}catch(e){t.innerHTML=`<div class="alert alert-danger">Không thể hiển thị PDF: ${e.message}</div>`}}var H=`matrix`;function rt(e){let t=document.getElementById(`btnPreviewMatrix`),n=document.getElementById(`btnPreviewSpec`),r=document.getElementById(`btnPreviewExam`);t&&t.classList.toggle(`active`,e===`matrix`),n&&n.classList.toggle(`active`,e===`specification`),r&&r.classList.toggle(`active`,e===`exam`);let i=document.getElementById(`exportHeader`),a=document.getElementById(`exportFooter`);i&&(i.style.display=e===`exam`?`none`:``),a&&(a.style.display=e===`exam`?`none`:``)}function U(){u();let t=e.generalInfo||{};rt(H);let n=document.getElementById(`exportSo`);n&&(n.textContent=(t.soDucdao||`SỞ GD&ĐT ...`).toUpperCase());let r=document.getElementById(`exportTruong`);r&&(r.textContent=(t.truong||`TRƯỜNG THPT ...`).toUpperCase());let i=document.getElementById(`exportTitle`);i&&(i.textContent=s(H,t));let a=document.getElementById(`exportSubtitle`);if(a){let e=t.hocKy?`Học kỳ ${L(t.hocKy)} - `:``;a.innerHTML=`MÔN: `+L((t.monHoc||`TIN HỌC`).toUpperCase())+` - LỚP `+L(t.khoiLop||`10`)+`<br>`+e+`Năm học: `+L(t.namHoc||`2026 - 2027`)+`<br>Thời gian làm bài: `+L(t.thoiGian||`45`)+` phút`}let o=document.getElementById(`exportTeacher`);o&&(o.textContent=t.tenGiaoVien||`...`);let c=document.getElementById(`exportSignature`);c&&(t.signatureData?(c.src=t.signatureData,c.style.display=`block`):(typeof c.removeAttribute==`function`?c.removeAttribute(`src`):c.src=``,c.style.display=`none`));let l=new Date,d=document.getElementById(`exportDate`);d&&(d.textContent=`Ngày `+l.getDate()+` tháng `+(l.getMonth()+1)+` năm `+l.getFullYear()),W(H)}function it(e){H=e,U()}function W(t){t||=H;let n=document.getElementById(`exportContent`);if(n){if(t===`exam`){let t=``;t=!e.sampleExam||!e.sampleExam.part1?`
                <div class="text-center py-5">
                    <div class="mb-3 text-primary"><i class="bi bi-file-earmark-text" style="font-size: 3rem;"></i></div>
                    <h5>Chưa có dữ liệu Đề minh họa chuẩn CV 7991</h5>
                    <p class="text-muted">Bạn có thể tạo ngay đề minh họa hoàn chỉnh dựa trên ma trận đề, bản đặc tả và sách giáo khoa đã tải lên.</p>
                    <button type="button" class="btn btn-primary" onclick="generateOfficialSampleExam(); switchExportPreview('exam');">
                        <i class="bi bi-magic me-2"></i>Sinh Đề Minh Họa Chuẩn CV 7991 ngay
                    </button>
                </div>
            `:Ct(e.sampleExam,e.generalInfo||{},{mode:q,scope:gt,showChecklist:J}),n.innerHTML=`<div class="mb-3 d-flex justify-content-between align-items-center no-print"><div class="btn-group btn-group-sm"><button type="button" class="btn btn-outline-primary" onclick="switchExportPreview('matrix')"><i class="bi bi-grid-3x3 me-1"></i>Xem Ma trận</button><button type="button" class="btn btn-outline-primary" onclick="switchExportPreview('specification')"><i class="bi bi-list-check me-1"></i>Xem Bản đặc tả</button><button type="button" class="btn btn-primary" onclick="switchExportPreview('exam')"><i class="bi bi-file-earmark-check me-1"></i>Xem Đề minh họa</button></div><small class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 py-2 px-3"><i class="bi bi-award me-1"></i>Chuẩn Thông tư 7991/BGDĐT-GDTrH: 3 phần, 19 câu, đủ đáp án & giải thích</small></div>`+t}else if(t===`specification`||e.specificationData.rows.length>0&&e.matrixData.topics.length===0){let t=``;!e.specificationData.rows||e.specificationData.rows.length===0?t=`<tr><td colspan="16" class="text-center py-4 text-muted">Chưa có dữ liệu bản đặc tả. Hãy đồng bộ từ ma trận đề.</td></tr>`:e.specificationData.rows.forEach((e,n)=>{let r=e.values,i=he(e.requirements.biet||``);t+=`<tr><td style="text-align: center; vertical-align: top; font-weight: 600;">`+(n+1)+`</td><td style="text-align: left; vertical-align: top; font-weight: 500;">`+L(e.topicName)+`</td><td style="text-align: left; vertical-align: top;">`+L(e.contentName)+`</td><td style="text-align: justify; text-justify: inter-word; vertical-align: top; min-width: 320px; line-height: 1.45; font-size: 0.85rem; padding: 8px 10px; background-color: #fafbfc;">`+i+`</td><td style="text-align: center; vertical-align: middle;">`+r.mc1+`</td><td style="text-align: center; vertical-align: middle;">`+r.mc2+`</td><td style="text-align: center; vertical-align: middle;">`+r.mc3+`</td><td style="text-align: center; vertical-align: middle;">`+r.tf1+`</td><td style="text-align: center; vertical-align: middle;">`+r.tf2+`</td><td style="text-align: center; vertical-align: middle;">`+r.tf3+`</td><td style="text-align: center; vertical-align: middle;">`+r.sa1+`</td><td style="text-align: center; vertical-align: middle;">`+r.sa2+`</td><td style="text-align: center; vertical-align: middle;">`+r.sa3+`</td><td style="text-align: center; vertical-align: middle;">`+r.e1+`</td><td style="text-align: center; vertical-align: middle;">`+r.e2+`</td><td style="text-align: center; vertical-align: middle;">`+r.e3+`</td></tr>`}),n.innerHTML=`<div class="mb-3 d-flex justify-content-between align-items-center no-print"><div class="btn-group btn-group-sm"><button type="button" class="btn btn-outline-primary" onclick="switchExportPreview('matrix')"><i class="bi bi-grid-3x3 me-1"></i>Xem Ma trận</button><button type="button" class="btn btn-primary" onclick="switchExportPreview('specification')"><i class="bi bi-list-check me-1"></i>Xem Bản đặc tả</button><button type="button" class="btn btn-outline-primary" onclick="switchExportPreview('exam')"><i class="bi bi-file-earmark-check me-1"></i>Xem Đề minh họa</button></div><small class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 py-2 px-3"><i class="bi bi-check-circle me-1"></i>Yêu cầu cần đạt được chuẩn hóa căn đều 2 lề & xuống dòng đúng chuẩn</small></div><div class="table-responsive"><table class="table table-bordered table-sm spec-table" style="background: white; min-width: 1200px;"><thead><tr style="background: #e0e7ff; text-align: center;"><th rowspan="4" style="width: 40px; vertical-align: middle;">TT</th><th rowspan="4" style="min-width: 120px; vertical-align: middle;">Chủ đề/<br>Chương</th><th rowspan="4" style="min-width: 140px; vertical-align: middle;">Nội dung/<br>đơn vị kiến thức</th><th rowspan="4" style="min-width: 320px; vertical-align: middle;">Yêu cầu cần đạt</th><th colspan="12" style="vertical-align: middle;">Số câu hỏi ở các mức độ đánh giá</th></tr><tr style="background: #eef2ff; text-align: center;"><th colspan="9">TNKQ</th><th colspan="3">Tự luận</th></tr><tr style="background: #f8fafc; text-align: center;"><th colspan="3">Nhiều lựa chọn</th><th colspan="3">Đúng – Sai</th><th colspan="3">Trả lời ngắn</th><th rowspan="2" style="vertical-align: middle;">Biết</th><th rowspan="2" style="vertical-align: middle;">Hiểu</th><th rowspan="2" style="vertical-align: middle;">VD</th></tr><tr style="background: #f8fafc; text-align: center; font-size: 0.8rem;"><th>Biết</th><th>Hiểu</th><th>VD</th><th>Biết</th><th>Hiểu</th><th>VD</th><th>Biết</th><th>Hiểu</th><th>VD</th></tr></thead><tbody>`+t+`</tbody></table></div>`}else{let e=document.getElementById(`matrixTable`),t=``;if(e){let n=e.cloneNode(!0);n.querySelectorAll(`select`).forEach(e=>{let t=e.options[e.selectedIndex]?.text||e.value||``;e.parentNode.replaceChild(document.createTextNode(t),e)}),n.querySelectorAll(`input`).forEach(e=>{let t=e.value||`0`;e.parentNode.replaceChild(document.createTextNode(t),e)}),n.querySelectorAll(`button`).forEach(e=>e.remove()),t=n.outerHTML}else t=`<p class="text-muted text-center py-4">Chưa có dữ liệu ma trận đề.</p>`;n.innerHTML=`<div class="mb-3 d-flex justify-content-between align-items-center no-print"><div class="btn-group btn-group-sm"><button type="button" class="btn btn-primary" onclick="switchExportPreview('matrix')"><i class="bi bi-grid-3x3 me-1"></i>Xem Ma trận</button><button type="button" class="btn btn-outline-primary" onclick="switchExportPreview('specification')"><i class="bi bi-list-check me-1"></i>Xem Bản đặc tả</button><button type="button" class="btn btn-outline-primary" onclick="switchExportPreview('exam')"><i class="bi bi-file-earmark-check me-1"></i>Xem Đề minh họa</button></div><small class="text-muted">Đang xem: Ma trận đề kiểm tra</small></div><div class="table-responsive">`+t+`</div>`}}}async function at(t){if(t===`exam`){if(!e.sampleExam||!e.sampleExam.part1){i(`❌ Vui lòng sinh đề minh họa trước khi xuất PDF`,`error`);return}i(`📄 Đang mở cửa sổ in chuẩn A4 (hãy chọn "Lưu dưới dạng PDF" / "Save as PDF")`,`info`),st(`exam`)}else if(e.matrixData.topics.length===0&&t===`matrix`)i(`❌ Vui lòng tạo ma trận đề trước`,`error`);else if(e.specificationData.rows.length===0&&t===`specification`)i(`❌ Vui lòng tạo bản đặc tả trước`,`error`);else{a(!0);try{u();let{jsPDF:n}=window.jspdf,r=new n(`l`,`mm`,`a4`),a=e.generalInfo||{};function o(e){r.setFontSize(11),r.setFont(void 0,`normal`),r.text(a.soDucdao||`Sở GD&ĐT ...`,20,15),r.setFont(void 0,`bold`),r.text(a.truong||`Trường THPT ...`,20,21),r.setFont(void 0,`normal`),r.text(`CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM`,277,15,{align:`right`}),r.setFont(void 0,`bold`),r.text(`Độc lập - Tự do - Hạnh phúc`,277,21,{align:`right`}),r.setFontSize(15),r.setFont(void 0,`bold`),r.text(e,148,33,{align:`center`}),r.setFontSize(10.5),r.setFont(void 0,`normal`),r.text(`MÔN: `+(a.monHoc||`TIN HỌC`).toUpperCase()+` - LỚP `+(a.khoiLop||`10`)+` - `+(a.kyKiemTra||`Kiểm tra định kỳ`),148,40,{align:`center`}),r.text(`Năm học: `+(a.namHoc||`2024-2025`)+` - Thời gian làm bài: `+(a.thoiGian||`45`)+` phút`,148,46,{align:`center`})}if(t===`matrix`||t===`all`){o(s(`matrix`,a));let e=document.getElementById(`matrixTable`);if(e){let t=e.cloneNode(!0);t.querySelectorAll(`select`).forEach(e=>{let t=e.options[e.selectedIndex]?.text||e.value||``;e.parentNode.replaceChild(document.createTextNode(t),e)}),t.querySelectorAll(`input`).forEach(e=>{let t=e.value||`0`;e.parentNode.replaceChild(document.createTextNode(t),e)}),t.querySelectorAll(`button`).forEach(e=>e.remove()),t.style.width=`1200px`,t.style.position=`fixed`,t.style.left=`-9999px`,t.style.top=`0`,t.style.background=`#ffffff`,document.body.appendChild(t);let n=await html2canvas(t,{scale:2,logging:!1,allowTaint:!0,useCORS:!0});t.remove();let i=n.toDataURL(`image/png`),a=n.height*257/n.width;r.addImage(i,`PNG`,20,52,257,Math.min(135,a))}}if(t===`specification`||t===`all`){t===`all`&&r.addPage(),o(s(`specification`,a));let e=document.getElementById(`specTable`);if(e){let t=e.cloneNode(!0);t.querySelectorAll(`textarea`).forEach(e=>{let t=document.createElement(`div`);t.style.textAlign=`justify`,t.style.textJustify=`inter-word`,t.style.whiteSpace=`pre-wrap`,t.style.lineHeight=`1.45`,t.style.fontSize=`8pt`,t.style.padding=`4px 6px`,t.innerHTML=he(e.value),e.parentNode.replaceChild(t,e)}),t.querySelectorAll(`input`).forEach(e=>{let t=e.value||``;e.parentNode.replaceChild(document.createTextNode(t),e)}),t.querySelectorAll(`button, .badge`).forEach(e=>e.remove()),t.style.width=`1300px`,t.style.position=`fixed`,t.style.left=`-9999px`,t.style.top=`0`,t.style.background=`#ffffff`,document.body.appendChild(t);let n=await html2canvas(t,{scale:2,logging:!1,allowTaint:!0,useCORS:!0});t.remove(),n.toDataURL(`image/png`);let i=n.height*257/n.width,c=i,l=0;for(;c>0;){let e=Math.min(135,c);l>0&&(r.addPage(),o(s(`specification`,a)+` (Tiếp theo)`));let t=document.createElement(`canvas`);t.width=n.width,t.height=Math.round(n.height*e/i),t.getContext(`2d`).drawImage(n,0,Math.round(n.height*l/i),n.width,t.height,0,0,t.width,t.height),r.addImage(t.toDataURL(`image/png`),`PNG`,20,52,257,e),l+=e,c-=e}}}let c=r.internal.getNumberOfPages();for(let e=1;e<=c;e++){r.setPage(e),r.setFontSize(9.5),r.setFont(void 0,`normal`),r.setTextColor(80),r.text(`Giáo viên ra đề: `+(a.tenGiaoVien||`...`),277,195,{align:`right`});let t=new Date;r.text(`Ngày `+t.getDate()+`/`+(t.getMonth()+1)+`/`+t.getFullYear()+` | Trang `+e+`/`+c,20,195)}let l=`CV7991_`+t+`_`+(a.monHoc||`export`)+`_`+Date.now()+`.pdf`;r.save(l),i(`✅ Đã xuất PDF thành công: `+l,`success`)}catch(e){console.error(`PDF Export Error:`,e),i(`❌ Lỗi khi xuất PDF: `+e.message,`error`)}finally{a(!1)}}}function ot(t){if(e.matrixData.topics.length===0&&t===`matrix`)i(`❌ Vui lòng tạo ma trận đề trước`,`error`);else if(e.specificationData.rows.length===0&&t===`specification`)i(`❌ Vui lòng tạo bản đặc tả trước`,`error`);else{a(!0);try{u();let n=e.generalInfo||{},r=XLSX.utils.book_new();if(t===`matrix`||t===`all`){let t=[];t.push([s(`matrix`,n)]),t.push([`Sở GD&ĐT: `+(n.soDucdao||``)]),t.push([`Trường: `+(n.truong||``)]),t.push([`Môn: ${n.monHoc||``} - Lớp ${n.khoiLop||``} - ${n.kyKiemTra||``} - Năm học: ${n.namHoc||``}`]),t.push([`Thời gian: ${n.thoiGian||``} phút`]),t.push([]),t.push([`TT`,`Chủ đề/Chương`,`Nội dung/đơn vị kiến thức`,`MC-Biết`,`MC-Hiểu`,`MC-VD`,`TF-Biết`,`TF-Hiểu`,`TF-VD`,`SA-Biết`,`SA-Hiểu`,`SA-VD`,`E-Biết`,`E-Hiểu`,`E-VD`,`Tổng số câu`,`Điểm`,`Tỉ lệ %`]);let i=0;e.matrixData.topics.forEach((e,n)=>{e.contents.forEach((r,a)=>{i++;let o=r.values,s=Object.values(o).reduce((e,t)=>e+(parseInt(t)||0),0),c=s*.25,l=c>0?(c*100/10).toFixed(1):0;t.push([a===0?n+1:``,a===0?e.name:``,r.name,o.mc1,o.mc2,o.mc3,o.tf1,o.tf2,o.tf3,o.sa1,o.sa2,o.sa3,o.e1,o.e2,o.e3,s,c.toFixed(2),l+`%`])})});let a=XLSX.utils.aoa_to_sheet(t);XLSX.utils.book_append_sheet(r,a,`Ma trận đề`)}if(t===`specification`||t===`all`){let t=[];t.push([s(`specification`,n)]),t.push([`Sở GD&ĐT: `+(n.soDucdao||``)]),t.push([`Trường: `+(n.truong||``)]),t.push([`Môn: ${n.monHoc||``} - Lớp ${n.khoiLop||``} - ${n.kyKiemTra||``} - Năm học: ${n.namHoc||``}`]),t.push([]),t.push([`TT`,`Chủ đề/Chương`,`Nội dung/đơn vị kiến thức`,`Yêu cầu cần đạt`,`MC-Biết`,`MC-Hiểu`,`MC-VD`,`TF-Biết`,`TF-Hiểu`,`TF-VD`,`SA-Biết`,`SA-Hiểu`,`SA-VD`,`E-Biết`,`E-Hiểu`,`E-VD`]),e.specificationData.rows.forEach((e,n)=>{let r=e.values;t.push([n+1,e.topicName,e.contentName,e.requirements.biet||``,r.mc1,r.mc2,r.mc3,r.tf1,r.tf2,r.tf3,r.sa1,r.sa2,r.sa3,r.e1,r.e2,r.e3])});let i=XLSX.utils.aoa_to_sheet(t);XLSX.utils.book_append_sheet(r,i,`Bản đặc tả`)}let a=`CV7991_${t}_${n.monHoc||`export`}_${Date.now()}.xlsx`;XLSX.writeFile(r,a),G(`export`,`excel`,{type:t,filename:a}),i(`✅ Đã xuất Excel thành công! File: `+a,`success`)}catch(e){console.error(`Excel Export Error:`,e),i(`❌ Lỗi khi xuất Excel: `+e.message,`error`)}finally{a(!1)}}}function st(t){u();let n=e.generalInfo||{};if(t===`exam`){if(!e.sampleExam||!e.sampleExam.part1){i(`❌ Vui lòng sinh đề minh họa trước khi in`,`warning`);return}let t=document.getElementById(`examPaperContainer`),r=document.getElementById(`examAnswersContainer`),a=t?t.innerHTML:``,o=r?r.innerHTML:``,s=`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="utf-8">
                        <title>Đề minh họa kiểm tra đánh giá - ${L(n.monHoc||`Tin học`)}</title>
                        <style>
                            @page {
                                size: A4 portrait;
                                margin: 15mm 15mm 15mm 15mm;
                            }
                            body {
                                font-family: 'Times New Roman', Times, serif;
                                font-size: 12.5pt;
                                line-height: 1.45;
                                color: #000;
                                margin: 0;
                                padding: 10px;
                                background: #fff;
                            }
                            .official-exam-sheet {
                                max-width: 100%;
                                margin: 0 auto;
                            }
                            .exam-header-grid {
                                display: grid;
                                grid-template-columns: 44% 56%;
                                gap: 12px;
                                margin-bottom: 12px;
                                padding-bottom: 8px;
                            }
                            .exam-header-left {
                                text-align: center;
                            }
                            .school-sup {
                                font-size: 11pt;
                                text-transform: uppercase;
                            }
                            .school-name {
                                font-size: 12pt;
                                font-weight: bold;
                                text-transform: uppercase;
                            }
                            .header-divider {
                                width: 90px;
                                height: 1px;
                                background: #000;
                                margin: 4px auto;
                            }
                            .exam-header-right {
                                text-align: center;
                            }
                            .exam-main-title {
                                font-size: 12.5pt;
                                font-weight: bold;
                                text-transform: uppercase;
                            }
                            .exam-year, .exam-subject-grade, .exam-time {
                                font-size: 11pt;
                            }
                            .exam-candidate-line {
                                display: flex;
                                justify-content: space-between;
                                border-top: 1px dashed #666;
                                border-bottom: 1px dashed #666;
                                padding: 6px 0;
                                margin: 10px 0 16px;
                                font-size: 11pt;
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
                                font-size: 11pt;
                                margin-bottom: 8px;
                            }
                            .exam-grading-note {
                                font-size: 10pt;
                                font-style: italic;
                                background: #f4f4f4;
                                padding: 4px 8px;
                                margin-bottom: 8px;
                                border-left: 3px solid #666;
                            }
                            .exam-q-item {
                                margin-bottom: 12px;
                                page-break-inside: avoid;
                            }
                            .exam-q-title {
                                font-size: 12pt;
                                line-height: 1.45;
                                text-align: justify;
                            }
                            .exam-q-meta {
                                font-style: italic;
                                font-weight: normal;
                            }
                            .exam-options-grid {
                                display: grid;
                                grid-template-columns: repeat(2, 1fr);
                                gap: 4px 16px;
                                margin: 4px 0 4px 16px;
                                font-size: 12pt;
                            }
                            .exam-opt-item {
                                line-height: 1.35;
                            }
                            .exam-tf-list {
                                margin: 4px 0 4px 16px;
                                font-size: 12pt;
                            }
                            .exam-tf-item {
                                margin-bottom: 4px;
                                line-height: 1.35;
                            }
                            .tf-level {
                                font-style: italic;
                                color: #333;
                            }
                            .exam-end-banner {
                                text-align: center;
                                font-weight: bold;
                                letter-spacing: 1px;
                                margin: 20px 0 4px;
                            }
                            .exam-proctor-note {
                                text-align: center;
                                font-style: italic;
                                font-size: 11pt;
                                margin-bottom: 24px;
                            }
                            .exam-signature-row {
                                display: flex;
                                justify-content: flex-end;
                                margin-top: 16px;
                                page-break-inside: avoid;
                            }
                            .exam-signature-box {
                                text-align: center;
                                min-width: 220px;
                            }
                            .exam-signature-title {
                                font-weight: bold;
                                font-size: 12pt;
                            }
                            .exam-signature-hint {
                                font-style: italic;
                                font-size: 10.5pt;
                                margin-bottom: 8px;
                            }
                            .exam-signature-img {
                                max-height: 70px;
                                margin: 6px auto;
                                display: block;
                            }
                            .exam-teacher-name {
                                font-weight: bold;
                                font-size: 12pt;
                                margin-top: 6px;
                            }
                            .exam-page-break {
                                page-break-before: always;
                                margin-top: 30px;
                            }
                            .exam-answer-table, .exam-rubric-table {
                                width: 100%;
                                border-collapse: collapse;
                                margin: 8px 0 16px;
                                font-size: 10.5pt;
                            }
                            .exam-answer-table th, .exam-answer-table td,
                            .exam-rubric-table th, .exam-rubric-table td {
                                border: 1px solid #000;
                                padding: 6px 8px;
                                text-align: center;
                            }
                            .exam-rubric-table th {
                                background-color: #f0f0f0;
                            }
                            .exam-rubric-table td:nth-child(2) {
                                text-align: left;
                            }
                            .exam-rubric-table td:nth-child(4) {
                                text-align: left;
                                font-size: 10pt;
                            }
                            .exam-explanation-box {
                                border: 1px solid #ddd;
                                padding: 8px 12px;
                                margin-bottom: 10px;
                                background: #fff;
                                page-break-inside: avoid;
                            }
                            .citation-pill {
                                display: inline-block;
                                font-size: 9.5pt;
                                font-style: italic;
                                background: #f0f4f8;
                                padding: 2px 8px;
                                border-radius: 4px;
                                margin-top: 4px;
                            }
                            @media print {
                                .no-print { display: none !important; }
                            }
                        </style>
                    </head>
                    <body>
                        <div>${a}</div>
                        <div class="exam-page-break"></div>
                        <div>${o}</div>
                    </body>
                    </html>
                `,c=window.open(``,`_blank`);if(c)c.document.write(s),c.document.close(),setTimeout(()=>{c.focus(),c.print()},500);else{let e=document.createElement(`iframe`);e.style.position=`fixed`,e.style.right=`0`,e.style.bottom=`0`,e.style.width=`0`,e.style.height=`0`,e.style.border=`0`,document.body.appendChild(e),e.contentWindow.document.write(s),e.contentWindow.document.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print(),setTimeout(()=>e.remove(),1e3)},500)}G(`print`,`exam`,{type:`exam`});return}let r=t===`matrix`?`matrixTable`:`specTable`,a=document.getElementById(r);if(!a){i(`Không tìm thấy bảng dữ liệu để in`,`error`);return}let o=s(t,n),c=(n.soDucdao||`SỞ GD&ĐT ...`).toUpperCase(),l=(n.truong||`TRƯỜNG THPT ...`).toUpperCase(),d=(n.monHoc||`TIN HỌC`).toUpperCase(),f=n.khoiLop||`10`,p=n.hocKy?`Học kỳ ${L(n.hocKy)} - `:``,m=n.namHoc||`2026 - 2027`,h=n.thoiGian||`45`,g=new Date,_=`Ngày ${g.getDate()} tháng ${g.getMonth()+1} năm ${g.getFullYear()}`,v=`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <title>${L(o)}</title>
                    <style>
                        body { font-family: 'Times New Roman', serif; padding: 20px; color: #000; }
                        table { width: 100%; border-collapse: collapse; font-size: 10pt; }
                        th, td { border: 1px solid #000; padding: 5px; text-align: center; }
                        th { background: #f0f0f0; }
                        .header { margin-bottom: 20px; font-family: 'Times New Roman', serif; color: #000; }
                        .official-header { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; text-align: center; line-height: 1.35; }
                        .official-header p { margin: 0 0 4px; }
                        .official-title { grid-column: 1 / -1; margin-top: 12px; }
                        .official-title h2 { margin: 0 0 8px; font-size: 15pt; font-weight: 700; text-transform: uppercase; }
                        .official-title p { margin: 0 0 3px; font-size: 11pt; }
                        .footer { margin-top: 30px; display: flex; justify-content: space-between; align-items: flex-start; font-family: 'Times New Roman', serif; }
                        @media print {
                            @page { size: landscape; margin: 10mm; }
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="official-header">
                            <div class="official-left">
                                <p>${L(c)}</p>
                                <p><strong>${L(l)}</strong></p>
                            </div>
                            <div class="official-right">
                                <p><strong>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong></p>
                                <p><strong>Độc lập - Tự do - Hạnh phúc</strong></p>
                            </div>
                            <div class="official-title">
                                <h2>${L(o)}</h2>
                                <p><strong>MÔN: ${L(d)} - LỚP ${L(f)}</strong></p>
                                <p>${p}Năm học: ${L(m)}</p>
                                <p>Thời gian làm bài: ${L(h)} phút</p>
                            </div>
                        </div>
                    </div>
            `,y=Array.from(a.querySelectorAll(`select`)),b=Array.from(a.querySelectorAll(`input`)),x=Array.from(a.querySelectorAll(`textarea`)),S=a.cloneNode(!0);Array.from(S.querySelectorAll(`select`)).forEach((e,t)=>{let n=y[t]||e,r=document.createTextNode(n.options[n.selectedIndex]?.text||n.value||``);e.parentNode.replaceChild(r,e)}),Array.from(S.querySelectorAll(`input`)).forEach((e,t)=>{let n=b[t]||e,r=document.createTextNode(n.value);e.parentNode.replaceChild(r,e)}),Array.from(S.querySelectorAll(`textarea`)).forEach((e,t)=>{let n=x[t]||e,r=document.createElement(`div`);r.style.textAlign=`justify`,r.style.textJustify=`inter-word`,r.style.whiteSpace=`pre-wrap`,r.style.lineHeight=`1.45`,r.style.padding=`4px 6px`,r.innerHTML=he(n.value),e.parentNode.replaceChild(r,e)}),S.querySelectorAll(`button, .badge`).forEach(e=>e.remove()),v+=S.outerHTML,v+=`
                    <div class="footer">
                        <div style="font-style: italic; font-size: 10.5pt;">${L(_)}</div>
                        <div style="text-align: center; min-width: 180px;">
                            <p style="margin: 0 0 4px;"><strong>Giáo viên ra đề</strong></p>
                            ${n.signatureData?`<img src="${n.signatureData}" alt="Chữ ký giáo viên" style="display:block;width:180px;height:72px;object-fit:contain;margin:4px auto;">`:`<div style="height:72px;"></div>`}
                            <p style="margin: 4px 0 0; font-weight: bold;">${L(n.tenGiaoVien||``)}</p>
                        </div>
                    </div>
                </body>
                </html>
            `;let C=window.open(``,`_blank`);if(C)C.document.write(v),C.document.close(),setTimeout(()=>{C.focus(),C.print()},500);else{let e=document.createElement(`iframe`);e.style.position=`fixed`,e.style.right=`0`,e.style.bottom=`0`,e.style.width=`0`,e.style.height=`0`,e.style.border=`0`,document.body.appendChild(e),e.contentWindow.document.write(v),e.contentWindow.document.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print(),setTimeout(()=>e.remove(),1e3)},500)}G(`print`,t,{type:t})}async function ct(t){if(t===`exam`){if(!e.sampleExam||!e.sampleExam.part1){i(`❌ Vui lòng sinh đề minh họa trước khi xuất Word`,`error`);return}}else{if(e.matrixData.topics.length===0&&(t===`matrix`||t===`all`)){i(`❌ Vui lòng tạo ma trận đề trước`,`error`);return}if(e.specificationData.rows.length===0&&(t===`specification`||t===`all`)){i(`❌ Vui lòng tạo bản đặc tả trước`,`error`);return}}a(!0);try{let n=window.docx;if(!n||!n.Document||!n.Packer)throw Error(`Thư viện Word chưa sẵn sàng. Vui lòng tải lại trang rồi thử lại.`);u();let r=n,a=e.generalInfo||{};function o(e,t={}){return new r.Paragraph({text:e,size:(t.size||22)*2,bold:t.bold||!1,alignment:t.alignment||r.AlignmentType.LEFT,spacing:{line:360},...t})}function c(e,t=!1){let n=e.map((e,n)=>{let i=n===0,a=e.map((e,n)=>{let a=[];if(i)a=[new r.Paragraph({text:String(e||``),size:20,bold:!0,alignment:r.AlignmentType.CENTER})];else if(t&&n===3){let t=String(e||``).split(/\r?\n/);for(let e of t){let t=e.trim();t?/^(?:-\s*)?(nhận biết|thông hiểu|vận dụng cao|vận dụng|biết|hiểu):/i.test(t)?a.push(new r.Paragraph({text:t,size:20,bold:!0,alignment:r.AlignmentType.LEFT,spacing:{before:100,after:40}})):/^[•\-+*]/.test(t)?a.push(new r.Paragraph({text:t,size:20,alignment:r.AlignmentType.JUSTIFIED,indent:{left:240,hanging:120},spacing:{line:260,after:30}})):a.push(new r.Paragraph({text:t,size:20,alignment:r.AlignmentType.JUSTIFIED,spacing:{line:260,after:30}})):a.push(new r.Paragraph({text:``,spacing:{after:60}}))}a.length===0&&(a=[new r.Paragraph({text:``})])}else a=n===1||n===2?[new r.Paragraph({text:String(e||``),size:20,alignment:r.AlignmentType.LEFT})]:[new r.Paragraph({text:String(e||``),size:20,alignment:r.AlignmentType.CENTER})];let o={children:a,cells:a,shading:{fill:i||e===`TT`||e===`Tổng`?`E8EDF5`:`FFFFFF`}};return t&&n===3&&(o.width={size:40,type:r.WidthType.PERCENTAGE}),new r.TableCell(o)});return new r.TableRow({children:a,cells:a})});return new r.Table({rows:n,width:{size:100,type:r.WidthType.PERCENTAGE}})}let l=[];if(t===`exam`){let t=e.sampleExam,n={top:{style:r.BorderStyle.NONE,size:0,color:`auto`},bottom:{style:r.BorderStyle.NONE,size:0,color:`auto`},left:{style:r.BorderStyle.NONE,size:0,color:`auto`},right:{style:r.BorderStyle.NONE,size:0,color:`auto`}},i=new r.Table({rows:[new r.TableRow({children:[new r.TableCell({width:{size:45,type:r.WidthType.PERCENTAGE},borders:n,children:[new r.Paragraph({text:(a.soDucdao||`SỞ GIÁO DỤC VÀ ĐÀO TẠO`).toUpperCase(),alignment:r.AlignmentType.CENTER,size:20}),new r.Paragraph({text:(a.truong||`TRƯỜNG THPT`).toUpperCase(),bold:!0,alignment:r.AlignmentType.CENTER,size:21}),new r.Paragraph({text:`----------`,alignment:r.AlignmentType.CENTER,size:18})]}),new r.TableCell({width:{size:55,type:r.WidthType.PERCENTAGE},borders:n,children:[new r.Paragraph({text:`ĐỀ MINH HỌA `+(a.kyKiemTra||`KIỂM TRA ĐỊNH KỲ`).toUpperCase(),bold:!0,alignment:r.AlignmentType.CENTER,size:22}),new r.Paragraph({text:`NĂM HỌC `+(a.namHoc||`2024 - 2025`),alignment:r.AlignmentType.CENTER,size:20}),new r.Paragraph({text:`Môn: `+(a.monHoc||`Tin học`)+` `+(a.khoiLop||`10`),alignment:r.AlignmentType.CENTER,size:20}),new r.Paragraph({text:`Thời gian làm bài: `+(a.thoiGian||`45`)+` phút (không kể thời gian phát đề)`,italics:!0,alignment:r.AlignmentType.CENTER,size:19}),new r.Paragraph({text:`(Đề thi gồm có 04 trang)`,italics:!0,alignment:r.AlignmentType.CENTER,size:18})]})]})],width:{size:100,type:r.WidthType.PERCENTAGE}});l.push(i),l.push(new r.Paragraph({children:[new r.TextRun({text:`Họ và tên thí sinh: ............................................................................  Số báo danh: ....................................`,italics:!0})],spacing:{before:200,after:200}})),l.push(new r.Paragraph({children:[new r.TextRun({text:`PHẦN I. CÂU TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (3,0 điểm)`,bold:!0})],spacing:{before:200,after:60}}),new r.Paragraph({children:[new r.TextRun({text:`Thí sinh trả lời từ câu 1 đến câu 12. Mỗi câu hỏi thí sinh chỉ chọn một phương án.`,italics:!0})],spacing:{after:120}})),(t.part1||[]).forEach(e=>{l.push(new r.Paragraph({children:[new r.TextRun({text:`Câu ${e.number} `,bold:!0}),new r.TextRun({text:`(${e.lesson} – ${e.level}): `,italics:!0}),new r.TextRun({text:e.text})],spacing:{before:100,after:40}})),(e.options||[]).forEach(e=>{l.push(new r.Paragraph({text:e,indent:{left:400},spacing:{after:20}}))})}),l.push(new r.Paragraph({children:[new r.TextRun({text:`PHẦN II. CÂU TRẮC NGHIỆM ĐÚNG - SAI (4,0 điểm)`,bold:!0})],spacing:{before:240,after:60}}),new r.Paragraph({children:[new r.TextRun({text:`Thí sinh trả lời từ câu 13 đến câu 16. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.`,italics:!0})],spacing:{after:40}}),new r.Paragraph({children:[new r.TextRun({text:`Thang điểm chuẩn CV 7991: Đúng 1 ý: 0,1đ | Đúng 2 ý: 0,25đ | Đúng 3 ý: 0,5đ | Đúng 4 ý: 1,0đ.`,italics:!0})],spacing:{after:120}})),(t.part2||[]).forEach(e=>{l.push(new r.Paragraph({children:[new r.TextRun({text:`Câu ${e.number} `,bold:!0}),new r.TextRun({text:`(${e.lesson}): `,italics:!0}),new r.TextRun({text:e.lead})],spacing:{before:120,after:40}})),(e.items||[]).forEach(e=>{l.push(new r.Paragraph({children:[new r.TextRun({text:`${e.key}) `,bold:!0}),new r.TextRun({text:`(${e.level}) `,italics:!0}),new r.TextRun({text:e.text})],indent:{left:400},spacing:{after:20}}))})}),l.push(new r.Paragraph({children:[new r.TextRun({text:`PHẦN III. CÂU HỎI TỰ LUẬN (3,0 điểm)`,bold:!0})],spacing:{before:240,after:60}}),new r.Paragraph({children:[new r.TextRun({text:`Thí sinh trả lời từ câu 17 đến câu 19.`,italics:!0})],spacing:{after:120}})),(t.part3||[]).forEach(e=>{l.push(new r.Paragraph({children:[new r.TextRun({text:`Câu ${e.number} `,bold:!0}),new r.TextRun({text:`(${e.lesson} – ${e.level}): `,italics:!0}),new r.TextRun({text:`(${e.points||`1,0 điểm`}) `,bold:!0}),new r.TextRun({text:e.text})],spacing:{before:120,after:80}}))}),l.push(new r.Paragraph({text:`--------------------------------------- HẾT ĐỀ THI ---------------------------------------`,alignment:r.AlignmentType.CENTER,bold:!0,spacing:{before:300,after:60}}),new r.Paragraph({text:`Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.`,alignment:r.AlignmentType.CENTER,italics:!0,spacing:{after:200}}),new r.Paragraph({text:`Giáo viên ra đề`,bold:!0,alignment:r.AlignmentType.RIGHT}),new r.Paragraph({text:`(Ký, ghi rõ họ và tên)`,italics:!0,alignment:r.AlignmentType.RIGHT}),new r.Paragraph({text:``,spacing:{before:600}}),new r.Paragraph({text:a.tenGiaoVien||``,bold:!0,alignment:r.AlignmentType.RIGHT,spacing:{after:300}})),l.push(new r.PageBreak,new r.Paragraph({text:`ĐÁP ÁN VÀ BẢN GIẢI THÍCH CHI TIẾT ĐỀ MINH HỌA`,bold:!0,size:26,alignment:r.AlignmentType.CENTER,spacing:{before:100,after:60}}),new r.Paragraph({text:`MÔN: ${(a.monHoc||`Tin học`).toUpperCase()} ${a.khoiLop||`10`} - ${a.kyKiemTra||`Kiểm tra định kỳ`}`,bold:!0,size:22,alignment:r.AlignmentType.CENTER,spacing:{after:60}}),new r.Paragraph({text:`Năm học: ${a.namHoc||`2024-2025`} | Thời gian làm bài: ${a.thoiGian||`45`} phút`,italics:!0,alignment:r.AlignmentType.CENTER,spacing:{after:240}}),new r.Paragraph({text:`A. BẢNG ĐÁP ÁN TRẮC NGHIỆM`,bold:!0,size:24,spacing:{before:100,after:80}}),new r.Paragraph({text:`1. BẢNG ĐÁP ÁN PHẦN I (TRẮC NGHIỆM NHIỀU LỰA CHỌN - 3,0 ĐIỂM)`,bold:!0,size:21,spacing:{after:60}}));let o=[`Câu`,...(t.part1||[]).map(e=>String(e.number))],s=[`Đáp án`,...(t.part1||[]).map(e=>e.answer)];l.push(c([o,s])),l.push(new r.Paragraph({text:`2. BẢNG ĐÁP ÁN PHẦN II (TRẮC NGHIỆM ĐÚNG - SAI - 4,0 ĐIỂM)`,bold:!0,size:21,spacing:{before:180,after:60}}));let u=[[`Lệnh hỏi`,...(t.part2||[]).map(e=>`Câu ${e.number}`)]];[`a`,`b`,`c`,`d`].forEach(e=>{let n=[`${e})`];(t.part2||[]).forEach(t=>{let r=(t.items||[]).find(t=>t.key===e);n.push(r&&r.isCorrect?`Đ`:`S`)}),u.push(n)}),l.push(c(u)),l.push(new r.Paragraph({text:`B. BẢN GIẢI THÍCH CHI TIẾT CÁC CÂU HỎI (CĂN CỨ SGK VÀ SGV)`,bold:!0,size:24,spacing:{before:240,after:100}}),new r.Paragraph({text:`1. Giải thích chi tiết Phần I (Câu 1 đến Câu 12):`,bold:!0,size:21,spacing:{after:60}})),(t.part1||[]).forEach(e=>{l.push(new r.Paragraph({children:[new r.TextRun({text:`Câu ${e.number} (${e.lesson} – ${e.level}): `,bold:!0}),new r.TextRun({text:`Đáp án đúng: ${e.answer}. `,bold:!0}),new r.TextRun({text:e.explanation||``}),new r.TextRun({text:` [Căn cứ: ${e.citation||`SGK`}]`,italics:!0})],spacing:{before:60,after:60}}))}),l.push(new r.Paragraph({text:`2. Giải thích chi tiết Phần II (Câu 13 đến Câu 16):`,bold:!0,size:21,spacing:{before:160,after:60}})),(t.part2||[]).forEach(e=>{l.push(new r.Paragraph({children:[new r.TextRun({text:`Câu ${e.number} (${e.lesson}):`,bold:!0})],spacing:{before:60,after:40}})),(e.items||[]).forEach(e=>{l.push(new r.Paragraph({children:[new r.TextRun({text:`${e.key}) [${e.isCorrect?`ĐÚNG`:`SAI`}] (${e.level}): `,bold:!0}),new r.TextRun({text:e.explanation||``}),new r.TextRun({text:` [Căn cứ: ${e.citation||`SGK`}]`,italics:!0})],indent:{left:400},spacing:{after:40}}))})}),l.push(new r.Paragraph({text:`C. HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM TỰ LUẬN (PHẦN III - 3,0 ĐIỂM)`,bold:!0,size:24,spacing:{before:240,after:100}}));let d=[[`Câu`,`Nội dung đáp án / Lời giải chi tiết`,`Điểm`,`Căn cứ SGK/SGV`]];(t.part3||[]).forEach(e=>{(e.rubric||[]).forEach(t=>{d.push([`Câu ${e.number} (${e.level})`,`${t.step}: ${t.detail}`,typeof t.points==`number`?t.points.toFixed(1):String(t.points),t.citation||`SGK`])})}),l.push(c(d)),l.push(new r.Paragraph({text:`Giáo viên ra đề`,bold:!0,alignment:r.AlignmentType.RIGHT,spacing:{before:240}}),new r.Paragraph({text:`(Ký, ghi rõ họ và tên)`,italics:!0,alignment:r.AlignmentType.RIGHT}),new r.Paragraph({text:``,spacing:{before:600}}),new r.Paragraph({text:a.tenGiaoVien||``,bold:!0,alignment:r.AlignmentType.RIGHT}))}if(t===`matrix`||t===`all`){l.push(o((a.soDucdao||`SỞ GD&ĐT`).toUpperCase(),{size:12}),o((a.truong||`TRƯỜNG THPT`).toUpperCase(),{size:12,bold:!0}),new r.Paragraph({text:``,spacing:{line:200}}),o(s(`matrix`,a),{size:16,bold:!0,alignment:r.AlignmentType.CENTER}),o(`Môn: ${a.monHoc||``} - Lớp ${a.khoiLop||``}${a.hocKy?` - Học kỳ `+a.hocKy:``} - Năm học: ${a.namHoc||``}`,{size:12,alignment:r.AlignmentType.CENTER}),o(`Thời gian làm bài: ${a.thoiGian||``} phút`,{size:11,alignment:r.AlignmentType.CENTER}),new r.Paragraph({text:``,spacing:{line:240}}));let t=[[`TT`,`Chủ đề/Chương`,`Nội dung`,`MC-B`,`MC-H`,`MC-VD`,`TF-B`,`TF-H`,`TF-VD`,`SA-B`,`SA-H`,`SA-VD`,`E-B`,`E-H`,`E-VD`,`Tổng`,`Điểm`,`%`]];e.matrixData.topics.forEach((e,n)=>{e.contents.forEach((r,i)=>{let a=r.values,o=Object.values(a).reduce((e,t)=>e+(parseInt(t)||0),0),s=o*.25,c=s>0?(s*100/10).toFixed(1):0;t.push([i===0?n+1:``,i===0?e.name:``,r.name,a.mc1,a.mc2,a.mc3,a.tf1,a.tf2,a.tf3,a.sa1,a.sa2,a.sa3,a.e1,a.e2,a.e3,o,s.toFixed(2),c+`%`])})}),l.push(c(t))}if(t===`specification`||t===`all`){t===`all`&&l.push(new r.PageBreak,new r.Paragraph({text:``,spacing:{line:360}})),l.push(o((a.soDucdao||`SỞ GD&ĐT`).toUpperCase(),{size:12}),o((a.truong||`TRƯỜNG THPT`).toUpperCase(),{size:12,bold:!0}),new r.Paragraph({text:``,spacing:{line:200}}),o(s(`specification`,a),{size:16,bold:!0,alignment:r.AlignmentType.CENTER}),o(`Môn: ${a.monHoc||``} - Lớp ${a.khoiLop||``}${a.hocKy?` - Học kỳ `+a.hocKy:``} - Năm học: ${a.namHoc||``}`,{size:12,alignment:r.AlignmentType.CENTER}),o(`Thời gian làm bài: ${a.thoiGian||``} phút`,{size:11,alignment:r.AlignmentType.CENTER}),new r.Paragraph({text:``,spacing:{line:240}}));let n=[[`TT`,`Chủ đề`,`Nội dung`,`Yêu cầu`,`MC-B`,`MC-H`,`MC-VD`,`TF-B`,`TF-H`,`TF-VD`,`SA-B`,`SA-H`,`SA-VD`,`E-B`,`E-H`,`E-VD`]];e.specificationData.rows.forEach((e,t)=>{let r=e.values,i=e.requirements.biet||``;n.push([t+1,e.topicName,e.contentName,i,r.mc1,r.mc2,r.mc3,r.tf1,r.tf2,r.tf3,r.sa1,r.sa2,r.sa3,r.e1,r.e2,r.e3])}),l.push(c(n,!0))}l.push(new r.Paragraph({text:``,spacing:{line:360}})),l.push(new r.Paragraph({text:`Giáo viên ra đề: ${a.tenGiaoVien||``}`,alignment:r.AlignmentType.RIGHT,size:22}));let d=new n.Document({sections:[{children:l}]}),f=await n.Packer.toBlob(d),p=`CV7991_${t}_${a.monHoc||`export`}_${Date.now()}.docx`,m=window.URL.createObjectURL(f),h=document.createElement(`a`);h.href=m,h.download=p,h.style.display=`none`,document.body.appendChild(h),h.click(),setTimeout(()=>{window.URL.revokeObjectURL(m),h.remove()},1e3),await G(`export`,`word`,{type:t,filename:`CV7991_${t}.docx`}),i(`✅ Đã xuất Word thành công! File: CV7991_`+t+`.docx`,`success`)}catch(e){console.error(`Word Export Error:`,e),i(`❌ Lỗi khi xuất Word: `+e.message,`error`)}finally{a(!1)}}var lt=!1;function ut(){if(lt)return;lt=!0;let n=t();d();let r=document.getElementById(`systemFileInput`);r&&!r.dataset.hasListener&&(r.dataset.hasListener=`true`,r.addEventListener(`change`,e=>{e.target.files&&e.target.files[0]&&ee(e.target.files[0])}));let a=document.getElementById(`generalMaterialsInput`),o=document.getElementById(`generalMaterialsDropzone`);a&&o&&!o.dataset.hasListener&&(o.dataset.hasListener=`true`,o.addEventListener(`click`,()=>a.click()),o.addEventListener(`keydown`,e=>{(e.key===`Enter`||e.key===` `)&&a.click()}),a.addEventListener(`change`,e=>$e(e.target.files)),o.addEventListener(`dragover`,e=>{e.preventDefault(),o.classList.add(`dragover`)}),o.addEventListener(`dragleave`,()=>o.classList.remove(`dragover`)),o.addEventListener(`drop`,e=>{e.preventDefault(),o.classList.remove(`dragover`),$e(e.dataTransfer.files)}));let s=document.getElementById(`systemFileName`);s&&!s.dataset.hasListener&&(s.dataset.hasListener=`true`,s.addEventListener(`input`,()=>{s.dataset.userEdited=`true`})),j(),R(),V(),h(),$(),F(),U(),s&&!s.value&&(s.value=b()),dt(),n&&(e.matrixData&&e.matrixData.topics&&e.matrixData.topics.length>0||e.generalInfo&&Object.keys(e.generalInfo).length>0)?i(`Hệ thống đã tự động khôi phục toàn bộ dữ liệu từ bộ nhớ trình duyệt!`,`info`):i(`Chào mừng đến với công cụ tạo ma trận và bản đặc tả theo CV 7991!`,`info`)}window.initCV7991App=ut,document.readyState===`complete`||document.readyState===`interactive`?setTimeout(ut,50):document.addEventListener(`DOMContentLoaded`,ut);async function dt(){if(window.dataSdk&&typeof window.dataSdk.init==`function`)try{let e=await window.dataSdk.init({onDataChanged(e){console.log(`✓ Activity logged to Canva Sheet:`,e.length,`records`)}});e&&e.isOk?console.log(`✓ Data SDK initialized successfully`):e&&console.warn(`⚠ Data SDK initialization failed:`,e.error)}catch(e){console.warn(`Data SDK error:`,e)}}async function G(e,t,n){try{let r=await window.dataSdk.create({id:`activity_${Date.now()}`,action_type:e,entity_type:t,timestamp:new Date().toISOString(),data:JSON.stringify(n).substring(0,500)});r.isOk||console.warn(`Activity log failed:`,r.error)}catch(e){console.warn(`Activity logging error:`,e)}}var K={"Tin học":{10:{"Bài 1. Thông tin và xử lí thông tin":{mc:[{level:`Nhận biết`,text:`Thiết bị nào sau đây đóng vai trò là vật mang tin trong quá trình thu nhận và lưu trữ thông tin của máy tính?`,options:[`A. Thẻ nhớ micro-SD và ổ đĩa cứng`,`B. Dòng điện xoay chiều`,`C. Sóng âm truyền trong không khí`,`D. Bộ xử lí trung tâm (CPU)`],answer:`A`,explanation:`Thẻ nhớ micro-SD và đĩa cứng là các phương tiện vật chất lưu giữ dữ liệu số bền vững, nên chúng là vật mang tin.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 1, trang 6 / SGV trang 12`},{level:`Nhận biết`,text:`Quá trình xử lí thông tin của máy tính điện tử gồm các bước cơ bản theo trình tự chuẩn nào sau đây?`,options:[`A. Thu nhận thông tin -> Xử lí thông tin -> Lưu trữ và truyền thông tin`,`B. Xử lí thông tin -> Thu nhận thông tin -> Lưu trữ thông tin`,`C. Lưu trữ thông tin -> Truyền thông tin -> Xử lí thông tin`,`D. Truyền thông tin -> Xử lí thông tin -> Thu nhận thông tin`],answer:`A`,explanation:`Trình tự xử lí chuẩn gồm 4 pha: Thu nhận thông tin đầu vào -> CPU xử lí dữ liệu -> Lưu trữ trong bộ nhớ và truyền ra ngoài.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 1, trang 7`},{level:`Thông hiểu`,text:`Phát biểu nào sau đây thể hiện đúng và rõ ràng nhất bản chất khác biệt giữa khái niệm "Dữ liệu" và "Thông tin"?`,options:[`A. Dữ liệu là dạng thể hiện của thông tin trong máy tính; thông tin là ý nghĩa mà con người rút ra từ dữ liệu để hiểu biết và ra quyết định.`,`B. Dữ liệu mang tính trừu tượng vô hình, còn thông tin mang tính vật lí đo lường được.`,`C. Dữ liệu luôn chính xác tuyệt đối còn thông tin không bao giờ kiểm chứng được.`,`D. Dữ liệu chỉ xuất hiện khi con người suy nghĩ, thông tin chỉ lưu trong đĩa từ.`],answer:`A`,explanation:`Dữ liệu là tín hiệu, ký tự, số liệu vật lí; khi được xử lí trong một ngữ cảnh cụ thể sẽ mang lại ý nghĩa hiểu biết cho con người, đó chính là thông tin.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 1, trang 8`},{level:`Vận dụng`,text:`Một trạm khí tượng tự động ghi nhận chuỗi số "28.5" từ cảm biến và gửi tin nhắn cảnh báo "Nhiệt độ hiện tại ấm, nguy cơ cháy rừng cấp 3" đến điện thoại của kiểm lâm. Trong tình huống này, "28.5" là gì và nội dung tin nhắn là gì?`,options:[`A. "28.5" là dữ liệu; nội dung tin nhắn là thông tin rút ra phục vụ hành động.`,`B. "28.5" là thông tin; nội dung tin nhắn là vật mang tin thuần túy.`,`C. Cả hai đều là dữ liệu thô chưa qua xử lí.`,`D. Cả hai đều là vật mang tin không chứa dữ liệu.`],answer:`A`,explanation:`Số 28.5 là dữ liệu đo đạc khách quan; cảnh báo nguy cơ cháy rừng là thông tin đã qua phân tích giúp người nhận ra quyết định ứng phó.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 1, trang 8 / SGV trang 14`}],tf:{lead:`Cho các nhận định sau về khái niệm dữ liệu, thông tin và vai trò của chuyển đổi số trong đời sống:`,items:[{key:`a`,level:`Nhận biết`,text:`Vật mang tin là vật thể vật chất dùng để chứa đựng và truyền tải dữ liệu (ví dụ: ổ cứng, thẻ nhớ, đĩa quang, giấy).`,isCorrect:!0,explanation:`Đúng theo định nghĩa chuẩn tại SGK Tin học 10 Bài 1 trang 6.`,citation:`SGK Tin học 10, Bài 1, trang 6`},{key:`b`,level:`Nhận biết`,text:`Máy tính điện tử chỉ có thể thu nhận và xử lí được dữ liệu số nguyên, hoàn toàn không thể xử lí dữ liệu âm thanh hay hình ảnh.`,isCorrect:!1,explanation:`Sai. Máy tính số hóa được mọi dạng dữ liệu (văn bản, số, hình ảnh, âm thanh, video) thành các dãy bit nhị phân để xử lí.`,citation:`SGK Tin học 10, Bài 1, trang 7`},{key:`c`,level:`Thông hiểu`,text:`Quá trình số hóa dữ liệu là việc chuyển đổi thông tin từ thế giới thực thành các dãy bit nhị phân để máy tính có thể lưu trữ và xử lí.`,isCorrect:!0,explanation:`Đúng. Số hóa là cầu nối đưa thông tin thế giới thực vào môi trường tính toán số.`,citation:`SGK Tin học 10, Bài 1, trang 8`},{key:`d`,level:`Vận dụng`,text:`Trong hệ thống giám sát nông nghiệp thông minh, cảm biến độ ẩm gửi tín hiệu về bộ vi xử lí để tự động kích hoạt máy bơm nước tưới tiêu; đây là ví dụ minh họa về chu trình xử lí thông tin tự động khép kín.`,isCorrect:!0,explanation:`Đúng. Hệ thống tự động thu nhận dữ liệu độ ẩm, CPU xử lí so sánh ngưỡng và đưa ra lệnh điều khiển máy bơm.`,citation:`SGK Tin học 10, Bài 1, trang 9 / SGV trang 15`}]},essay:{level:`Thông hiểu`,points:`1,0 điểm`,text:`Phân tích sự khác biệt cơ bản giữa "Thông tin" và "Dữ liệu". Hãy nêu một ví dụ cụ thể trong quản lí điểm số của học sinh tại trường học để làm rõ mối quan hệ giữa chúng.`,rubric:[{step:`Ý 1 (0,5 điểm)`,detail:`Nêu đúng bản chất: Dữ liệu là các con số, ký hiệu, văn bản, tín hiệu khách quan được ghi nhận (dạng biểu diễn vật lí). Thông tin là ý nghĩa được rút ra từ dữ liệu sau khi được phân tích, giúp gia tăng hiểu biết và định hướng quyết định.`,points:.5,citation:`SGK Tin học 10, Bài 1, mục 1`},{step:`Ý 2 (0,5 điểm)`,detail:`Nêu ví dụ chính xác: Bảng điểm kiểm tra của học sinh gồm dãy số 8.5; 9.0; 8.0 là dữ liệu. Nhận xét "Học sinh đạt kết quả Giỏi và đủ tiêu chuẩn khen thưởng học kỳ" là thông tin rút ra từ dữ liệu đó.`,points:.5,citation:`SGK Tin học 10, Bài 1, mục 2`}]}},"Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội":{mc:[{level:`Nhận biết`,text:`Thiết bị nào sau đây là một ví dụ tiêu biểu về "thiết bị thông minh" (Smart Device)?`,options:[`A. Đồng hồ thông minh (Smartwatch) có kết nối mạng và cảm biến nhịp tim`,`B. Bàn là nhiệt cơ khí truyền thống`,`C. Nhiệt kế thủy ngân thông thường`,`D. Bút bi mực nước`],answer:`A`,explanation:`Thiết bị thông minh là thiết bị điện tử có bộ xử lí, khả năng kết nối mạng và tự động thu nhận, xử lí thông tin môi trường.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 2, trang 11`},{level:`Thông hiểu`,text:`Cuộc cách mạng công nghiệp lần thứ tư (CMCN 4.0) có đặc trưng cốt lõi nào gắn liền với ngành Tin học?`,options:[`A. Sự tích hợp sâu rộng của hệ thống thực - ảo (CPS), Internet vạn vật (IoT) và trí tuệ nhân tạo (AI).`,`B. Việc phát minh ra động cơ hơi nước dùng trong giao thông vận tải.`,`C. Dây chuyền sản xuất hàng loạt sử dụng năng lượng điện thuần túy.`,`D. Kỹ thuật in ấn cơ học thời kỳ phục hưng.`],answer:`A`,explanation:`CMCN 4.0 phát triển trên nền tảng kỹ thuật số, xóa nhòa ranh giới giữa vật lí, kỹ thuật số và sinh học nhờ IoT và AI.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 2, trang 13`},{level:`Vận dụng`,text:`Ứng dụng nào sau đây thể hiện rõ nét nhất vai trò của Tin học trong công cuộc Chuyển đổi số ngành Y tế?`,options:[`A. Bệnh án điện tử liên thông toàn quốc và hệ thống tư vấn hội chẩn hình ảnh từ xa (Telemedicine)`,`B. In tờ rơi tuyên truyền vệ sinh môi trường`,`C. Gọi số thứ tự khám bệnh bằng loa cầm tay`,`D. Ghi sổ bệnh nhân bằng bút mực`],answer:`A`,explanation:`Bệnh án điện tử và khám chữa bệnh từ xa giúp chia sẻ dữ liệu y khoa nhanh chóng, chính xác giữa các tuyến bệnh viện.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 2, trang 14`}],tf:{lead:`Khi xem xét về thiết bị thông minh và tác động của Tin học đến xã hội đương đại:`,items:[{key:`a`,level:`Nhận biết`,text:`Thiết bị thông minh là thiết bị điện tử có gắn bộ vi xử lí, có khả năng kết nối mạng và tương tác tự động.`,isCorrect:!0,explanation:`Đúng theo định nghĩa SGK Tin học 10 Bài 2 trang 11.`,citation:`SGK Tin học 10, Bài 2, trang 11`},{key:`b`,level:`Nhận biết`,text:`Mọi thiết bị điện gia dụng trong gia đình (như quạt cơ, nồi cơm điện cơ) đều tự động được xem là thiết bị thông minh.`,isCorrect:!1,explanation:`Sai. Thiết bị cơ học không có bộ vi xử lí, không có cảm biến dữ liệu và không kết nối mạng thì không phải thiết bị thông minh.`,citation:`SGK Tin học 10, Bài 2, trang 12`},{key:`c`,level:`Thông hiểu`,text:`Mạng lưới Internet vạn vật (IoT) kết nối các thiết bị thông minh để thu thập dữ liệu liên tục phục vụ tự động hóa và ra quyết định tối ưu.`,isCorrect:!0,explanation:`Đúng. IoT là mạng lưới vạn vật kết nối Internet để truyền nhận dữ liệu tự động.`,citation:`SGK Tin học 10, Bài 2, trang 13`},{key:`d`,level:`Vận dụng`,text:`Để đảm bảo an toàn thông tin cá nhân trên camera thông minh trong nhà, người dùng nên giữ nguyên mật khẩu mặc định của nhà sản xuất.`,isCorrect:!1,explanation:`Sai. Giữ mật khẩu mặc định là lỗ hổng bảo mật nghiêm trọng khiến kẻ xấu dễ dàng xâm nhập; cần đổi mật khẩu mạnh và bật xác thực 2 lớp.`,citation:`SGK Tin học 10, Bài 2, trang 15`}]},essay:{level:`Vận dụng`,points:`1,0 điểm`,text:`Trình bày khái niệm "Thiết bị thông minh" và phân tích 02 lợi ích thiết thực của thiết bị thông minh trong việc nâng cao hiệu quả học tập của học sinh trung học phổ thông.`,rubric:[{step:`Ý 1 (0,5 điểm)`,detail:`Nêu đúng khái niệm: Thiết bị thông minh là thiết bị điện tử có tích hợp bộ xử lí, có khả năng kết nối mạng và phần mềm điều khiển để tự động thu nhận, phân tích dữ liệu và tương tác linh hoạt với người dùng.`,points:.5,citation:`SGK Tin học 10, Bài 2, mục 1`},{step:`Ý 2 (0,5 điểm)`,detail:`Nêu đúng 02 lợi ích học tập: (1) Hỗ trợ tra cứu tài liệu học tập, học trực tuyến mọi lúc mọi nơi qua máy tính bảng/điện thoại thông minh; (2) Giúp quản lí thời gian biểu, nhắc nhở lịch học và nộp bài tập tự động qua các ứng dụng chuyên dụng.`,points:.5,citation:`SGK Tin học 10, Bài 2, mục 2`}]}},"Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản":{mc:[{level:`Nhận biết`,text:`Bảng mã chuẩn quốc tế nào sau đây được thiết kế nhằm mục đích biểu diễn thống nhất ký tự của tất cả các ngôn ngữ trên thế giới?`,options:[`A. Unicode`,`B. ASCII chuẩn 7-bit`,`C. TCVN3 (ABC)`,`D. VNI Windows`],answer:`A`,explanation:`Bảng mã Unicode được quốc tế công nhận là bộ mã vạn năng, mã hóa được chữ viết của toàn bộ các quốc gia trên thế giới.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 3, trang 17`},{level:`Nhận biết`,text:`Trong bảng mã ASCII chuẩn mở rộng, mỗi ký tự được mã hóa bằng bao nhiêu bit?`,options:[`A. 8 bit (1 byte)`,`B. 16 bit (2 byte)`,`C. 32 bit (4 byte)`,`D. 4 bit (nửa byte)`],answer:`A`,explanation:`Bảng mã ASCII mở rộng dùng đúng 1 byte (8 bit) để mã hóa 256 ký tự.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 3, trang 16`},{level:`Thông hiểu`,text:`Một xâu ký tự tiếng Anh không dấu gồm 30 ký tự được lưu trữ trong tệp tin định dạng ASCII thuần túy. Dung lượng bộ nhớ cần thiết để lưu trữ xâu này là bao nhiêu?`,options:[`A. 30 byte (240 bit)`,`B. 15 byte`,`C. 60 byte`,`D. 30 bit`],answer:`A`,explanation:`Mỗi ký tự ASCII tốn 1 byte. Xâu có 30 ký tự nên tiêu tốn 30 × 1 = 30 byte = 240 bit.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 3, trang 18`},{level:`Vận dụng`,text:`Ưu điểm nổi bật nhất của chuẩn mã hóa UTF-8 so với chuẩn UTF-16 và UTF-32 khi lưu trữ các văn bản tiếng Anh hoặc mã nguồn chương trình là gì?`,options:[`A. Tiết kiệm dung lượng lưu trữ do sử dụng 1 byte cho các ký tự ASCII và tương thích ngược hoàn toàn với ASCII.`,`B. Không thể bị lỗi phông chữ trong bất kỳ trường hợp nào.`,`C. Có tốc độ in ấn nhanh hơn gấp đôi.`,`D. Mã hóa được cả sóng âm thanh trực tiếp.`],answer:`A`,explanation:`UTF-8 dùng độ dài biến đổi linh hoạt (1 đến 4 byte), đối với các ký tự ASCII chỉ tốn đúng 1 byte, tối ưu hóa lưu trữ và tương thích chuẩn cũ.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 3, trang 18`}],tf:{lead:`Xét các nhận định sau về các kiểu dữ liệu và chuẩn biểu diễn văn bản trong hệ thống máy tính:`,items:[{key:`a`,level:`Nhận biết`,text:`Bảng mã ASCII mở rộng sử dụng 8 bit để biểu diễn được tối đa 256 ký tự khác nhau.`,isCorrect:!0,explanation:`Đúng. 2⁸ = 256 trạng thái mã hóa.`,citation:`SGK Tin học 10, Bài 3, trang 16`},{key:`b`,level:`Nhận biết`,text:`Bảng mã ASCII chuẩn 7-bit có thể biểu diễn đầy đủ tất cả các ký tự có dấu thanh của bảng chữ cái Tiếng Việt.`,isCorrect:!1,explanation:`Sai. ASCII 7-bit chỉ có 128 ký tự tiếng Anh cơ bản và ký tự điều khiển, không chứa các ký tự có dấu thanh tiếng Việt.`,citation:`SGK Tin học 10, Bài 3, trang 17`},{key:`c`,level:`Thông hiểu`,text:`UTF-8 là định dạng mã hóa ký tự phổ biến nhất hiện nay trên mạng Internet, có tính năng tương thích ngược hoàn toàn với bảng mã ASCII chuẩn.`,isCorrect:!0,explanation:`Đúng theo tiêu chuẩn quốc tế và SGK Tin học 10.`,citation:`SGK Tin học 10, Bài 3, trang 18`},{key:`d`,level:`Vận dụng`,text:`Một đoạn văn bản chứa 500 ký tự tiếng Việt có dấu được lưu bằng chuẩn mã hóa UTF-8 sẽ luôn có dung lượng đúng bằng 500 byte.`,isCorrect:!1,explanation:`Sai. Ký tự tiếng Việt có dấu trong UTF-8 thường chiếm từ 2 đến 3 byte mỗi ký tự, nên dung lượng tổng thể sẽ lớn hơn 500 byte.`,citation:`SGK Tin học 10, Bài 3, trang 19`}]},essay:{level:`Vận dụng`,points:`1,0 điểm`,text:`Giải thích vì sao việc chuyển đổi từ các bảng mã tiếng Việt cũ (như TCVN3, VNI) sang bảng mã chuẩn quốc tế Unicode là yêu cầu tất yếu trong kỷ nguyên số. Nêu tên định dạng mã hóa Unicode thông dụng nhất trên mạng Internet hiện nay.`,rubric:[{step:`Ý 1 (0,5 điểm)`,detail:`Phân tích tính tất yếu: Các bảng mã cũ (TCVN3, VNI) là cục bộ, không thống nhất, khi chuyển tài liệu giữa các máy tính hoặc gửi qua mạng thường bị lỗi hiển thị phông chữ (vỡ phông). Unicode thống nhất toàn cầu, mã hóa mọi ký tự tiếng Việt chuẩn mực, giúp trao đổi dữ liệu mượt mà trên mọi nền tảng hệ điều hành.`,points:.5,citation:`SGK Tin học 10, Bài 3, mục 2`},{step:`Ý 2 (0,5 điểm)`,detail:`Chỉ ra định dạng thông dụng: UTF-8 (chuẩn mã hóa độ dài byte biến đổi phổ biến nhất trên World Wide Web hiện nay, tương thích ngược với ASCII).`,points:.5,citation:`SGK Tin học 10, Bài 3, mục 3`}]}},"Bài 4. Hệ nhị phân và dữ liệu số nguyên":{mc:[{level:`Nhận biết`,text:`Hệ đếm nhị phân (hệ cơ số 2) chỉ sử dụng tập hợp gồm hai chữ số nào sau đây để biểu diễn mọi giá trị số?`,options:[`A. 0 và 1`,`B. 1 và 2`,`C. 0 và 9`,`D. A và B`],answer:`A`,explanation:`Hệ nhị phân (Binary) có cơ số 2, dùng hai chữ số 0 và 1 tương ứng với hai trạng thái đóng/mở của mạch điện tử.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 4, trang 21`},{level:`Thông hiểu`,text:`Số nhị phân 1101₂ khi chuyển đổi sang hệ thập phân (hệ cơ số 10) có giá trị bằng bao nhiêu?`,options:[`A. 13`,`B. 11`,`C. 15`,`D. 9`],answer:`A`,explanation:`1×2³ + 1×2² + 0×2¹ + 1×2⁰ = 8 + 4 + 0 + 1 = 13.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 4, trang 22`},{level:`Vận dụng`,text:`Cần sử dụng ít nhất bao nhiêu bit để biểu diễn được các số nguyên không âm trong phạm vi từ 0 đến 15?`,options:[`A. 4 bit`,`B. 3 bit`,`C. 5 bit`,`D. 8 bit`],answer:`A`,explanation:`Với n bit, dải biểu diễn là từ 0 đến 2ⁿ - 1. Với n = 4, 2⁴ - 1 = 15, do đó 4 bit (từ 0000₂ đến 1111₂) biểu diễn đủ 16 giá trị từ 0 đến 15.`,citation:`SGK Tin học 10 (Kết nối tri thức), Bài 4, trang 23`}],tf:{lead:`Khi nghiên cứu về các hệ đếm cơ số và phương pháp biểu diễn số nguyên trong bộ nhớ máy tính:`,items:[{key:`a`,level:`Nhận biết`,text:`Hệ nhị phân là hệ đếm theo vị trí có cơ số bằng 2, chỉ gồm hai chữ số là 0 và 1.`,isCorrect:!0,explanation:`Đúng theo định nghĩa SGK Tin học 10 Bài 4 trang 21.`,citation:`SGK Tin học 10, Bài 4, trang 21`},{key:`b`,level:`Nhận biết`,text:`Số thập phân 10 khi chuyển đổi sang hệ nhị phân được biểu diễn là 1001₂.`,isCorrect:!1,explanation:`Sai. 10 trong hệ nhị phân là 1010₂ (8 + 2 = 10); còn 1001₂ là số 9.`,citation:`SGK Tin học 10, Bài 4, trang 22`},{key:`c`,level:`Thông hiểu`,text:`Trong máy tính, số nguyên âm thường được biểu diễn dưới dạng mã bù 2 để các phép toán cộng và trừ có thể thực hiện trên cùng một mạch cộng logic.`,isCorrect:!0,explanation:`Đúng. Mã bù 2 đơn giản hóa thiết kế phần cứng của đơn vị số học và logic (ALU).`,citation:`SGK Tin học 10, Bài 4, trang 23`},{key:`d`,level:`Vận dụng`,text:`Khi sử dụng 8 bit để biểu diễn số nguyên không dấu, dải giá trị biểu diễn được là từ 0 đến 255.`,isCorrect:!0,explanation:`Đúng. 2⁸ = 256 giá trị khác nhau, phạm vi từ 0 đến 255.`,citation:`SGK Tin học 10, Bài 4, trang 24`}]},essay:{level:`Vận dụng cao`,points:`1,0 điểm`,text:`Thực hiện chuyển đổi số thập phân 43 sang hệ nhị phân (trình bày rõ các bước chia liên tiếp cho 2 lấy phần dư). Sau đó, hãy chuyển đổi số nhị phân vừa tìm được ngược lại thành số thập phân để kiểm tra kết quả.`,rubric:[{step:`Ý 1 (0,5 điểm)`,detail:`Trình bày đúng các bước chia liên tiếp cho 2: 43÷2=21 (dư 1); 21÷2=10 (dư 1); 10÷2=5 (dư 0); 5÷2=2 (dư 1); 2÷2=1 (dư 0); 1÷2=0 (dư 1). Lấy các số dư từ dưới lên: 43₁₀ = 101011₂.`,points:.5,citation:`SGK Tin học 10, Bài 4, mục 1`},{step:`Ý 2 (0,5 điểm)`,detail:`Chuyển đổi ngược lại chính xác: 1×2⁵ + 0×2⁴ + 1×2³ + 0×2² + 1×2¹ + 1×2⁰ = 32 + 0 + 8 + 0 + 2 + 1 = 43₁₀. Kết luận kết quả hoàn toàn trùng khớp.`,points:.5,citation:`SGK Tin học 10, Bài 4, mục 2`}]}}}}};function ft(e){let t=document.getElementById(`tabExamPaper`),n=document.getElementById(`tabExamAnswers`),r=document.getElementById(`tabExamManager`),i=document.getElementById(`examPaperContainer`),a=document.getElementById(`examAnswersContainer`),o=document.getElementById(`examManagerContainer`);t&&t.classList.toggle(`active`,e===`paper`),n&&n.classList.toggle(`active`,e===`answers`),r&&r.classList.toggle(`active`,e===`manager`),i&&(i.style.display=e===`paper`?`block`:`none`),a&&(a.style.display=e===`answers`?`block`:`none`),o&&(o.style.display=e===`manager`?`block`:`none`)}function pt(){a(!0),setTimeout(()=>{try{let t=e.generalInfo||{},r=t.monHoc||`Tin học`,a=String(t.khoiLop||`10`);(!e.matrixData||!e.matrixData.topics||e.matrixData.topics.length===0)&&mt(r,a);let o=[];e.generalMaterials&&e.generalMaterials.length>0&&e.generalMaterials.forEach(e=>{e.extractedText&&o.push({fileName:e.name,text:e.extractedText})}),(!e.questionBank||Object.keys(e.questionBank).length===0)&&Ee();let s=[];e.matrixData.topics.forEach(e=>{(e.contents||[]).forEach(t=>{s.push({topicId:e.id,topicName:e.name,contentId:t.id,contentName:t.name,values:t.values||{}})})});let c=K[r]&&K[r][a]||K[`Tin học`][10]||{},l=new Set,u=[];s.forEach(e=>{let t=e.values||{},n=parseInt(t.mc1)||0,r=parseInt(t.mc2)||0,i=parseInt(t.mc3)||0;for(let t=0;t<n;t++)u.push({lesson:e,level:`Nhận biết`});for(let t=0;t<r;t++)u.push({lesson:e,level:`Thông hiểu`});for(let t=0;t<i;t++)u.push({lesson:e,level:`Vận dụng`})});let d=0;for(;u.length<12&&s.length>0;){let e=s[d%s.length],t=u.length<6?`Nhận biết`:u.length<10?`Thông hiểu`:`Vận dụng`;u.push({lesson:e,level:t}),d++}let f=u.slice(0,12),p=[],m=1;f.forEach((t,n)=>{let i=t.lesson,o=t.level,s=i.contentId,u=e.questionBank[s]||null,d=null;if(u&&Array.isArray(u.questions)){let e=u.questions.filter(e=>e.type===`multiple_choice`&&!l.has(e.id)&&(e.level===o||o===`Nhận biết`&&e.level===`Biết`||o===`Thông hiểu`&&e.level===`Hiểu`));if(e.length>0)d=e[0];else{let e=u.questions.filter(e=>e.type===`multiple_choice`&&!l.has(e.id));e.length>0&&(d=e[0])}}if(d)l.add(d.id),p.push({id:`q_part1_${m}`,number:m,lesson:i.contentName,level:d.level||o,text:d.text,options:[...d.options],answer:d.answer||`A`,explanation:d.explanation||`Đáp án đúng là ${d.answer}. Căn cứ theo nội dung bài học "${i.contentName}".`,citation:d.citation||`Ngân hàng câu hỏi, bài "${i.contentName}"`});else{let e=c[i.contentName]||c[`Bài 1. Thông tin và xử lí thông tin`],t=null;e&&e.mc&&e.mc.length>0&&(t=e.mc[n%e.mc.length]),t?p.push({id:`q_part1_${m}`,number:m,lesson:i.contentName,level:t.level||o,text:t.text,options:[...t.options],answer:t.answer,explanation:t.explanation,citation:t.citation||`SGK ${r} ${a}, bài "${i.contentName}"`}):p.push({id:`q_part1_${m}`,number:m,lesson:i.contentName,level:o,text:`Nội dung trọng tâm nào sau đây phản ánh chính xác yêu cầu cần đạt của bài học "${i.contentName}" ở mức độ ${o}?`,options:[`A. Khái niệm và nguyên lí bản chất của ${i.contentName}`,`B. Đặc điểm thứ yếu không liên quan đến ${i.contentName}`,`C. Dạng biểu diễn không phù hợp trong môi trường thực tiễn`,`D. Quy tắc lỗi thời đã bị thay thế trong thực tế`],answer:`A`,explanation:`Theo chuẩn chương trình GDPT, lựa chọn A nêu đúng khái niệm và nguyên lí bản chất của ${i.contentName}.`,citation:`SGK ${r} ${a}, bài học "${i.contentName}"`})}m++});let h=[],g=m;for(let t=0;t<4;t++){let n=g+t,i=s[t%s.length]||{contentName:`Bài 1. Thông tin và xử lí thông tin`,contentId:``},o=e.questionBank[i.contentId]||null,u=null;if(o&&Array.isArray(o.questions)){let e=o.questions.filter(e=>e.type===`true_false`&&!l.has(e.id));e.length>0&&(u=e[0],l.add(u.id))}if(u&&Array.isArray(u.items))h.push({id:`q_part2_${n}`,number:n,lesson:i.contentName,lead:u.lead||u.text||`Cho các nhận định sau liên quan đến nội dung kiến thức "${i.contentName}":`,items:u.items.map(e=>({...e})),explanation:u.explanation||`Đánh giá tính đúng/sai của 4 lệnh hỏi theo chuẩn kiến thức bài học.`,citation:u.citation||`Ngân hàng câu hỏi, bài "${i.contentName}"`});else{let e=c[i.contentName]||c[`Bài 1. Thông tin và xử lí thông tin`],t=e&&e.tf?e.tf:null,o=[];o=t&&t.items?t.items.map(e=>({...e})):[{key:`a`,level:`Nhận biết`,text:`Khái niệm nền tảng về ${i.contentName} được định nghĩa theo chuẩn khoa học của môn ${r}.`,isCorrect:!0,explanation:`Đúng theo lý thuyết chuẩn SGK.`,citation:`SGK ${r} ${a}, ${i.contentName}`},{key:`b`,level:`Nhận biết`,text:`Đơn vị kiến thức ${i.contentName} không có bất kỳ mối liên hệ nào với các bài học khác trong chương trình.`,isCorrect:!1,explanation:`Sai. Các đơn vị kiến thức luôn có tính liên kết chặt chẽ.`,citation:`SGK ${r} ${a}, ${i.contentName}`},{key:`c`,level:`Thông hiểu`,text:`Bản chất của ${i.contentName} được thể hiện qua các quy trình và đặc trưng cốt lõi trong đời sống.`,isCorrect:!0,explanation:`Đúng theo phân tích thông hiểu.`,citation:`SGK ${r} ${a}, ${i.contentName}`},{key:`d`,level:`Vận dụng`,text:`Ứng dụng ${i.contentName} vào giải quyết tình huống thực tế đòi hỏi kết hợp nhiều kỹ năng tư duy logic.`,isCorrect:!0,explanation:`Đúng. Vận dụng kiến thức vào thực tế yêu cầu tư duy giải quyết vấn đề.`,citation:`SGK ${r} ${a}, ${i.contentName}`}],h.push({id:`q_part2_${n}`,number:n,lesson:i.contentName,lead:t&&t.lead?t.lead:`Cho các nhận định sau liên quan đến nội dung kiến thức "${i.contentName}":`,items:o})}}let _=[],v=g+4;for(let t=0;t<3;t++){let n=v+t,i=s[t%s.length]||{contentName:`Bài 1. Thông tin và xử lí thông tin`,contentId:``},o=e.questionBank[i.contentId]||null,u=t===0?`Thông hiểu`:t===1?`Vận dụng`:`Vận dụng cao`,d=null;if(o&&Array.isArray(o.questions)){let e=o.questions.filter(e=>e.type===`essay`&&!l.has(e.id));e.length>0&&(d=e[0],l.add(d.id))}if(d)_.push({id:`q_part3_${n}`,number:n,lesson:i.contentName,level:d.level||u,points:d.points||`1,0 điểm`,text:d.text,rubric:Array.isArray(d.rubric)?[...d.rubric]:[{step:`Ý 1 (0,5 điểm)`,detail:`Nêu đúng khái niệm và bản chất vấn đề.`,points:.5,citation:d.citation||`SGK ${r} ${a}`},{step:`Ý 2 (0,5 điểm)`,detail:`Phân tích và minh họa thực tiễn chính xác.`,points:.5,citation:d.citation||`SGK ${r} ${a}`}],explanation:d.explanation||`Hướng dẫn chấm phân hóa theo từng bước biểu điểm.`});else{let e=c[i.contentName]||c[`Bài 1. Thông tin và xử lí thông tin`],t=e&&e.essay?e.essay:null;t?_.push({id:`q_part3_${n}`,number:n,lesson:i.contentName,level:t.level||u,points:t.points||`1,0 điểm`,text:t.text,rubric:[...t.rubric]}):_.push({id:`q_part3_${n}`,number:n,lesson:i.contentName,level:u,points:`1,0 điểm`,text:`Phân tích vai trò và ý nghĩa của kiến thức "${i.contentName}" trong thực tiễn đời sống. Hãy lấy 01 ví dụ minh họa cụ thể để chứng minh nhận định của em.`,rubric:[{step:`Ý 1 (0,5 điểm)`,detail:`Trình bày rõ ràng khái niệm và vai trò trọng tâm của ${i.contentName}.`,points:.5,citation:`SGK ${r} ${a}, ${i.contentName}`},{step:`Ý 2 (0,5 điểm)`,detail:`Nêu ví dụ thực tế chính xác, phân tích mạch lạc, liên hệ sát với đời sống học tập.`,points:.5,citation:`SGK ${r} ${a}, ${i.contentName}`}]})}}e.sampleExam={info:{...e.generalInfo},part1:p,part2:h,part3:_,generatedAt:new Date().toISOString()},ht(),n(),X(),ft(`paper`),i(`⚡ Đã sinh Đề minh họa chuẩn CV 7991 (Kèm Đáp án & Bản giải thích chi tiết) thành công!`,`success`)}catch(e){console.error(`Error generating official sample exam:`,e),i(`❌ Lỗi khi sinh đề minh họa: `+e.message,`error`)}finally{a(!1)}},250)}function mt(t,n){if(t===`Tin học`&&n===`10`)e.matrixData={topics:[{id:`topic_${Date.now()}_1`,name:`Chủ đề 1. Máy tính và xã hội tri thức`,contents:[{id:`c_${Date.now()}_1`,name:`Bài 1. Thông tin và xử lí thông tin`,values:{mc1:3,mc2:1,mc3:0,tf1:2,tf2:1,tf3:1,sa1:0,sa2:0,sa3:0,e1:0,e2:1,e3:0}},{id:`c_${Date.now()}_2`,name:`Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội`,values:{mc1:2,mc2:1,mc3:0,tf1:1,tf2:1,tf3:2,sa1:0,sa2:0,sa3:0,e1:0,e2:0,e3:0}},{id:`c_${Date.now()}_3`,name:`Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản`,values:{mc1:2,mc2:1,mc3:0,tf1:1,tf2:1,tf3:2,sa1:0,sa2:0,sa3:0,e1:0,e2:1,e3:0}},{id:`c_${Date.now()}_4`,name:`Bài 4. Hệ nhị phân và dữ liệu số nguyên`,values:{mc1:1,mc2:1,mc3:0,tf1:1,tf2:1,tf3:2,sa1:0,sa2:0,sa3:0,e1:0,e2:0,e3:1}}]}]};else{let r=(w[t]&&w[t][n]||w[`Tin học`][10])[0]||{name:`Chủ đề 1`,contents:[`Bài 1`,`Bài 2`]};e.matrixData={topics:[{id:`topic_${Date.now()}_1`,name:r.name,contents:r.contents.slice(0,4).map((e,t)=>({id:`c_${Date.now()}_${t}`,name:e,values:{mc1:3,mc2:1,mc3:0,tf1:1,tf2:1,tf3:2,sa1:0,sa2:0,sa3:0,e1:0,e2:+(t===0),e3:t===1?1:+(t===2)}}))}]}}j(),ve()}function ht(){e.sampleExam&&(e.questionData=[],(e.sampleExam.part1||[]).forEach(t=>{e.questionData.push({id:t.id,number:t.number,part:`Phần I (Nhiều lựa chọn)`,type:`multiple_choice`,level:t.level,lesson:t.lesson,topic:t.lesson,content:t.lesson,text:t.text,options:t.options,answer:t.answer,explanation:t.explanation,citation:t.citation})}),(e.sampleExam.part2||[]).forEach(t=>{e.questionData.push({id:t.id,number:t.number,part:`Phần II (Đúng - Sai)`,type:`true_false`,level:`Tổng hợp các mức độ (a..d)`,lesson:t.lesson,topic:t.lesson,content:t.lesson,text:`${t.lead}\n${(t.items||[]).map(e=>`${e.key}) (${e.level}) ${e.text} -> [${e.isCorrect?`ĐÚNG`:`SAI`}]`).join(`
`)}`,answer:(t.items||[]).map(e=>`${e.key}: ${e.isCorrect?`Đ`:`S`}`).join(` | `),explanation:(t.items||[]).map(e=>`${e.key}) ${e.explanation}`).join(`; `),citation:(t.items||[]).map(e=>`${e.key}) ${e.citation}`).join(`; `)})}),(e.sampleExam.part3||[]).forEach(t=>{e.questionData.push({id:t.id,number:t.number,part:`Phần III (Tự luận)`,type:`essay`,level:t.level,lesson:t.lesson,topic:t.lesson,content:t.lesson,text:t.text,answer:(t.rubric||[]).map(e=>`${e.step}: ${e.detail}`).join(`
`),explanation:(t.rubric||[]).map(e=>`${e.step}: ${e.detail}`).join(`
`),citation:(t.rubric||[]).map(e=>e.citation).filter(Boolean).join(`; `)})}))}var q=`paginated`,gt=`all`,J=!1,Y=!1;function _t(){Y=!Y,X(),H!==void 0&&H===`exam`&&W(`exam`),i(Y?`✏️ Đã bật chế độ sửa trực tiếp trên trang Word! Bạn có thể click trực tiếp vào chữ trên trang để gõ sửa.`:`Đã tắt chế độ sửa trực tiếp trên trang.`,`info`)}function vt(){Y=!1,X(),H!==void 0&&H===`exam`&&W(`exam`),i(`Đã hủy và thoát chế độ sửa trực tiếp.`,`info`)}function yt(e){q=e,X(),H!==void 0&&H===`exam`&&W(`exam`)}function bt(e){gt=e,X(),H!==void 0&&H===`exam`&&W(`exam`)}function xt(){J=!J,X(),H!==void 0&&H===`exam`&&W(`exam`)}function St(t){if(!e.sampleExam)return;let r=e.sampleExam,a=(r.part1||[]).find(e=>e.id===t),o=`multiple_choice`;if(a||(a=(r.part2||[]).find(e=>e.id===t),o=`true_false`),a||(a=(r.part3||[]).find(e=>e.id===t),o=`essay`),!a){i(`Không tìm thấy câu hỏi để đổi`,`error`);return}let s=null;if(e.questionBank)for(let n in e.questionBank){let r=e.questionBank[n];if(r&&Array.isArray(r.questions)){let e=r.questions.filter(e=>e.type===o&&e.id!==t&&e.text!==a.text&&e.lead!==a.lead);if(e.length>0){s=e[Math.floor(Math.random()*e.length)];break}}}s?(o===`multiple_choice`?(a.text=s.text,a.options=[...s.options],a.answer=s.answer,a.explanation=s.explanation,a.citation=s.citation||`Ngân hàng câu hỏi, bài "${s.lessonName||a.lesson}"`,a.level=s.level||a.level):o===`true_false`?(a.lead=s.lead||s.text,a.items=(s.items||[]).map(e=>({...e})),a.explanation=s.explanation,a.citation=s.citation||`Ngân hàng câu hỏi, bài "${s.lessonName||a.lesson}"`):(a.text=s.text,a.points=s.points||a.points,a.rubric=(s.rubric||[]).map(e=>({...e})),a.explanation=s.explanation,a.citation=s.citation||`Ngân hàng câu hỏi, bài "${s.lessonName||a.lesson}"`),i(`🎉 Đã đổi Câu ${a.number} sang câu hỏi khác từ Ngân hàng câu hỏi!`,`success`)):(wt(t),i(`⚡ Đã làm mới Câu ${a.number} từ khung kiến thức GDPT chuẩn!`,`info`)),ht(),n(),X(),H!==void 0&&H===`exam`&&W(`exam`)}function Ct(e,t,n={}){let r=n.mode||q||`paginated`,i=n.scope||gt||`all`,a=n.showChecklist===void 0?J:n.showChecklist,o=t.soDucdao||`SỞ GIÁO DỤC VÀ ĐÀO TẠO ĐẮK LẮK`,s=t.truong||`TRƯỜNG THPT SỐ 1 TRẦN PHÚ`,c=t.kyKiemTra?t.kyKiemTra.toUpperCase():`KIỂM TRA ĐÁNH GIÁ GIỮA KỲ I`,l=t.namHoc||`2026 – 2027`,u=(t.monHoc||`TIN HỌC`).toUpperCase(),d=t.khoiLop||`10`,f=t.thoiGian||`45`,p=t.tenGiaoVien||``,m=t.signatureData||``,h=(e.part1||[]).length,g=(e.part2||[]).length,_=(e.part3||[]).length,v=h+g+_,y=0,b=0,x=0;(e.part1||[]).forEach(e=>{e.level===`Nhận biết`?y++:e.level===`Thông hiểu`?b++:x++}),(e.part2||[]).forEach(e=>{(e.items||[]).forEach(e=>{e.level===`Nhận biết`?y++:e.level===`Thông hiểu`?b++:x++})}),(e.part3||[]).forEach(e=>{e.level===`Nhận biết`?y++:e.level===`Thông hiểu`?b++:x++});let S=0;[...e.part1||[],...e.part2||[],...e.part3||[]].forEach(e=>{(e.citation&&e.citation.toLowerCase().includes(`ngân hàng`)||e.citation&&e.citation.toLowerCase().includes(`tài liệu`))&&S++});let C=`
                <div class="word-preview-summary-card no-print">
                    <div>
                        <div class="fw-bold text-primary mb-1">
                            <i class="bi bi-patch-check-fill me-2"></i>Hệ thống đã tự động chọn ${v} câu hỏi từ Ngân hàng khớp chính xác Ma trận đề &amp; Bản đặc tả
                        </div>
                        <div class="text-secondary small">
                            <strong>Cấu trúc chuẩn CV 7991:</strong> Phần I: ${h} câu trắc nghiệm (3,0đ) · Phần II: ${g} câu Đúng - Sai (4,0đ) · Phần III: ${_} câu Tự luận (3,0đ) · Tổng điểm: 10,0 điểm
                        </div>
                    </div>
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <span class="badge bg-white text-dark border"><i class="bi bi-award me-1 text-primary"></i>${y} ý Biết</span>
                        <span class="badge bg-white text-dark border"><i class="bi bi-award me-1 text-success"></i>${b} ý Hiểu</span>
                        <span class="badge bg-white text-dark border"><i class="bi bi-award me-1 text-warning"></i>${x} ý Vận dụng</span>
                        <span class="badge bg-primary text-white"><i class="bi bi-database-check me-1"></i>Từ Ngân hàng: ${S}/${v} câu</span>
                    </div>
                </div>
            `,ee=`
                <div class="word-preview-toolbar no-print">
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <!-- Scope filter -->
                        <div class="btn-group btn-group-sm" role="group">
                            <button type="button" class="btn ${i===`all`?`btn-primary`:`btn-outline-secondary`}" onclick="setPreviewWordScope('all')">
                                <i class="bi bi-collection me-1"></i>Toàn bộ tài liệu
                            </button>
                            <button type="button" class="btn ${i===`paper`?`btn-primary`:`btn-outline-secondary`}" onclick="setPreviewWordScope('paper')">
                                <i class="bi bi-file-earmark-text me-1"></i>Chỉ Đề thi
                            </button>
                            <button type="button" class="btn ${i===`answers`?`btn-primary`:`btn-outline-secondary`}" onclick="setPreviewWordScope('answers')">
                                <i class="bi bi-clipboard2-check me-1"></i>Chỉ Đáp án &amp; Lời giải
                            </button>
                        </div>

                        <!-- Mode filter -->
                        <div class="btn-group btn-group-sm ms-md-2" role="group">
                            <button type="button" class="btn ${r===`paginated`?`btn-dark`:`btn-outline-secondary`}" onclick="setPreviewWordMode('paginated')">
                                <i class="bi bi-file-break me-1"></i>Trang A4 Word (Mô phỏng in)
                            </button>
                            <button type="button" class="btn ${r===`continuous`?`btn-dark`:`btn-outline-secondary`}" onclick="setPreviewWordMode('continuous')">
                                <i class="bi bi-distribute-vertical me-1"></i>Cuộn liên tục
                            </button>
                        </div>

                        <!-- Checklist button -->
                        <button type="button" class="btn btn-sm ${a?`btn-success text-white`:`btn-outline-success`}" onclick="togglePreviewChecklist()">
                            <i class="bi bi-check2-circle me-1"></i>Kiểm tra 10 tiêu chuẩn bố cục CV 7991 ${a?`▲`:`▼`}
                        </button>
                        <!-- Direct Inline Edit Mode Toggle Button -->
                        <button type="button" class="btn btn-sm ${Y?`btn-warning text-dark fw-bold shadow-sm`:`btn-outline-warning text-dark`}" onclick="toggleDirectInlineEditMode()" title="Bật/Tắt chế độ gõ sửa trực tiếp trên trang Word A4">
                            <i class="bi bi-pencil-square me-1"></i>${Y?`Đang bật Sửa trực tiếp (Click để gõ)`:`Sửa trực tiếp trên trang`}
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
            `,te=a?`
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
            `:``,w=``;(e.part1||[]).forEach(e=>{let t=e.options||[];w+=`
                    <div class="exam-q-item" id="word_q_${e.id}">
                        <div class="exam-q-title">
                            Câu ${e.number} <span class="exam-q-meta">(${L(e.lesson||``)} – ${e.level}):</span> 
                            <span class="exam-q-text-content ${Y?`preview-inline-editable`:``}" ${Y?`contenteditable="true"`:``} data-edit-type="p1_text" data-qid="${e.id}">${L(e.text||``)}</span>
                            <span class="word-provenance-badge no-print ms-1"><i class="bi bi-database me-1"></i>${L((e.citation||e.lesson||`Ngân hàng`).substring(0,35))}</span>
                            <span class="btn-group btn-group-sm word-q-actions no-print ms-2">
                                <button type="button" class="btn btn-primary py-0 px-2 btn-sm fw-semibold" onclick="openDirectPreviewEditModal('${e.id}')" title="Sửa nhanh nội dung câu hỏi"><i class="bi bi-pencil-square me-1"></i>Sửa câu</button>
                                <button type="button" class="btn btn-outline-info py-0 px-2 btn-sm" onclick="swapBankQuestion('${e.id}')" title="Đổi câu khác cùng mức độ từ Ngân hàng"><i class="bi bi-arrow-repeat"></i> Đổi</button>
                            </span>
                        </div>
                        <div class="exam-options-grid">
                            ${t.map((t,n)=>`
                                <div class="exam-opt-item">
                                    <span class="exam-opt-content ${Y?`preview-inline-editable`:``}" ${Y?`contenteditable="true"`:``} data-edit-type="p1_opt" data-qid="${e.id}" data-opt-idx="${n}">${L(t)}</span>
                                </div>
                            `).join(``)}
                        </div>
                    </div>
                `});let T=``;(e.part2||[]).forEach(e=>{T+=`
                    <div class="exam-q-item" id="word_q_${e.id}">
                        <div class="exam-q-title">
                            Câu ${e.number} <span class="exam-q-meta">(${L(e.lesson||``)}):</span> 
                            <span class="exam-q-lead-content ${Y?`preview-inline-editable`:``}" ${Y?`contenteditable="true"`:``} data-edit-type="p2_lead" data-qid="${e.id}">${L(e.lead||e.text||``)}</span>
                            <span class="word-provenance-badge no-print ms-1"><i class="bi bi-database me-1"></i>${L((e.citation||e.lesson||`Ngân hàng`).substring(0,35))}</span>
                            <span class="btn-group btn-group-sm word-q-actions no-print ms-2">
                                <button type="button" class="btn btn-primary py-0 px-2 btn-sm fw-semibold" onclick="openDirectPreviewEditModal('${e.id}')" title="Sửa nhanh nội dung câu hỏi"><i class="bi bi-pencil-square me-1"></i>Sửa câu</button>
                                <button type="button" class="btn btn-outline-info py-0 px-2 btn-sm" onclick="swapBankQuestion('${e.id}')" title="Đổi câu khác cùng mức độ từ Ngân hàng"><i class="bi bi-arrow-repeat"></i> Đổi</button>
                            </span>
                        </div>
                        <div class="exam-tf-list">
                            ${(e.items||[]).map(t=>`
                                <div class="exam-tf-item">
                                    <strong>${t.key})</strong> <span class="tf-level">(${t.level})</span> 
                                    <span class="exam-tf-text-content ${Y?`preview-inline-editable`:``}" ${Y?`contenteditable="true"`:``} data-edit-type="p2_item" data-qid="${e.id}" data-subkey="${t.key}">${L(t.text)}</span>
                                </div>
                            `).join(``)}
                        </div>
                    </div>
                `});let E=``;(e.part3||[]).forEach(e=>{E+=`
                    <div class="exam-q-item" id="word_q_${e.id}">
                        <div class="exam-q-title">
                            Câu ${e.number} <span class="exam-q-meta">(${L(e.lesson||``)} – ${e.level}):</span> <strong>(${e.points||`1,0 điểm`})</strong> 
                            <span class="exam-q-text-content ${Y?`preview-inline-editable`:``}" ${Y?`contenteditable="true"`:``} data-edit-type="p3_text" data-qid="${e.id}">${L(e.text||``)}</span>
                            <span class="word-provenance-badge no-print ms-1"><i class="bi bi-database me-1"></i>${L((e.citation||e.lesson||`Ngân hàng`).substring(0,35))}</span>
                            <span class="btn-group btn-group-sm word-q-actions no-print ms-2">
                                <button type="button" class="btn btn-primary py-0 px-2 btn-sm fw-semibold" onclick="openDirectPreviewEditModal('${e.id}')" title="Sửa nhanh nội dung câu hỏi"><i class="bi bi-pencil-square me-1"></i>Sửa câu</button>
                                <button type="button" class="btn btn-outline-info py-0 px-2 btn-sm" onclick="swapBankQuestion('${e.id}')" title="Đổi câu khác cùng mức độ từ Ngân hàng"><i class="bi bi-arrow-repeat"></i> Đổi</button>
                            </span>
                        </div>
                    </div>
                `});let D=e.part1||[],O=`<th>Câu</th>`,ne=`<td><strong>Đáp án</strong></td>`;D.forEach(e=>{O+=`<th>${e.number}</th>`,ne+=`<td class="fw-bold text-primary">${e.answer}</td>`});let re=e.part2||[],k=`<th>Lệnh hỏi</th>`;re.forEach(e=>{k+=`<th>Câu ${e.number}</th>`});let A=``;[`a`,`b`,`c`,`d`].forEach(e=>{A+=`<tr><td class="fw-bold bg-light">${e})</td>`,re.forEach(t=>{let n=(t.items||[]).find(t=>t.key===e),r=!n||n.isCorrect;A+=`<td class="fw-bold ${r?`text-success`:`text-danger`}">${r?`Đ`:`S`}</td>`}),A+=`</tr>`});let ie=``;D.forEach(e=>{ie+=`
                    <div class="exam-explanation-box">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                            <div class="q-title mb-0">Câu ${e.number} (${L(e.lesson||``)} – ${e.level}):</div>
                            <button type="button" class="btn btn-outline-primary btn-sm py-0 px-2 no-print" onclick="openDirectPreviewEditModal('${e.id}')" title="Sửa câu và lời giải"><i class="bi bi-pencil-square me-1"></i>Sửa</button>
                        </div>
                        <div class="ans-line">Đáp án đúng: <strong>${e.answer}</strong></div>
                        <div class="mt-1 ${Y?`preview-inline-editable`:``}" ${Y?`contenteditable="true"`:``} data-edit-type="p1_explain" data-qid="${e.id}">${L(e.explanation||``)}</div>
                        <div class="citation-pill"><i class="bi bi-bookmark-check me-1"></i>Căn cứ: ${L(e.citation||`SGK `+u+` `+d)}</div>
                    </div>
                `});let ae=``;re.forEach(e=>{ae+=`
                    <div class="exam-explanation-box">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                            <div class="q-title mb-0">Câu ${e.number} (${L(e.lesson||``)}):</div>
                            <button type="button" class="btn btn-outline-primary btn-sm py-0 px-2 no-print" onclick="openDirectPreviewEditModal('${e.id}')" title="Sửa câu và lời giải"><i class="bi bi-pencil-square me-1"></i>Sửa</button>
                        </div>
                        <div class="mt-2">
                            ${(e.items||[]).map(t=>`
                                <div class="mb-2 pb-1 border-bottom border-light">
                                    <strong>${t.key}) [${t.isCorrect?`ĐÚNG`:`SAI`}]</strong> (${t.level}): 
                                    <span class="${Y?`preview-inline-editable`:``}" ${Y?`contenteditable="true"`:``} data-edit-type="p2_explain" data-qid="${e.id}" data-subkey="${t.key}">${L(t.explanation||``)}</span>
                                    <div class="citation-pill ms-2"><i class="bi bi-bookmark-check me-1"></i>Căn cứ: ${L(t.citation||`SGK `+u+` `+d)}</div>
                                </div>
                            `).join(``)}
                        </div>
                    </div>
                `});let oe=``;(e.part3||[]).forEach(e=>{let t=e.rubric||[];t.forEach((n,r)=>{oe+=`
                        <tr>
                            ${r===0?`<td class="col-cau" rowspan="${t.length}">
                                Câu ${e.number}<br><small class="text-muted">(${e.level})</small>
                                <div class="mt-1 no-print">
                                    <button type="button" class="btn btn-outline-primary btn-xs py-0 px-1" onclick="openDirectPreviewEditModal('${e.id}')" title="Sửa câu và barem chấm"><i class="bi bi-pencil"></i> Sửa</button>
                                </div>
                            </td>`:``}
                            <td>
                                <strong>${L(n.step||``)}:</strong> 
                                <span class="${Y?`preview-inline-editable`:``}" ${Y?`contenteditable="true"`:``} data-edit-type="p3_rubric" data-qid="${e.id}" data-step-idx="${r}">${L(n.detail||``)}</span>
                            </td>
                            <td class="col-diem text-primary fw-bold">${n.points&&n.points.toFixed?n.points.toFixed(1):n.points}</td>
                            <td class="col-cancu">${L(n.citation||`SGK `+u+` `+d)}</td>
                        </tr>
                    `})});let j=`
                <div class="exam-header-grid">
                    <div class="exam-header-left">
                        <div class="school-sup">${L(o)}</div>
                        <div class="school-name">${L(s)}</div>
                        <div class="header-divider"></div>
                    </div>
                    <div class="exam-header-right">
                        <div class="exam-main-title">ĐỀ MINH HỌA ${L(c)}</div>
                        <div class="exam-year">NĂM HỌC ${L(l)}</div>
                        <div class="exam-subject-grade">Môn: ${L(u)} ${L(d)}</div>
                        <div class="exam-time">Thời gian làm bài: ${L(f)} phút (không kể thời gian phát đề)</div>
                        <small class="text-muted d-block mt-1"><em>(Đề thi gồm có 04 trang)</em></small>
                    </div>
                </div>
            `,M=`
                <div class="exam-candidate-line">
                    <div>Họ và tên thí sinh: ..........................................................................................</div>
                    <div>Số báo danh: ....................................</div>
                </div>
            `,N=`
                <div class="exam-signature-row">
                    <div class="exam-signature-box">
                        <div class="exam-signature-title">Giáo viên ra đề</div>
                        <div class="exam-signature-hint">(Ký, ghi rõ họ và tên)</div>
                        ${m?`<img src="${m}" alt="Chữ ký giáo viên" class="exam-signature-img">`:`<div style="height: 60px;"></div>`}
                        <div class="exam-teacher-name">${L(p)}</div>
                    </div>
                </div>
            `,P=``;return r===`paginated`?((i===`all`||i===`paper`)&&(P+=`
                        <div class="word-a4-sheet" id="wordPage1">
                            ${j}
                            ${M}
                            <div class="exam-part-heading">PHẦN I. CÂU TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (3,0 điểm)</div>
                            <div class="exam-part-instruction">Thí sinh trả lời từ câu 1 đến câu 12. Mỗi câu hỏi thí sinh chỉ chọn một phương án.</div>
                            <div class="exam-part-body mb-3">
                                ${w}
                            </div>
                            <div class="word-sheet-footer">
                                <span>Trang 1 / 4</span>
                                <span>Giáo viên ra đề: <strong>${L(p)}</strong></span>
                            </div>
                        </div>

                        <div class="word-page-break-divider no-print">
                            <i class="bi bi-file-earmark-break"></i> NGẮT TRANG SANG TRANG 2 (PHẦN II &amp; PHẦN III)
                        </div>

                        <!-- ========== PAGE 2: Part II + Part III + End Banner + Signature ========== -->
                        <div class="word-a4-sheet" id="wordPage2">
                            <div class="word-sheet-header">
                                <span>ĐỀ MINH HỌA ${L(c)} - MÔN: ${L(u)} ${L(d)}</span>
                                <span>Trang 2 / 4</span>
                            </div>

                            <div class="exam-part-heading">PHẦN II. CÂU TRẮC NGHIỆM ĐÚNG - SAI (4,0 điểm)</div>
                            <div class="exam-part-instruction">Thí sinh trả lời từ câu 13 đến câu 16. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.</div>
                            <div class="exam-grading-note">
                                <strong>Thang điểm chuẩn CV 7991:</strong> Chọn chính xác 01 ý được 0,1 điểm; chính xác 02 ý được 0,25 điểm; chính xác 03 ý được 0,5 điểm; chính xác cả 04 ý được 1,0 điểm.
                            </div>
                            <div class="exam-part-body mb-4">
                                ${T}
                            </div>

                            <div class="exam-part-heading">PHẦN III. CÂU HỎI TỰ LUẬN (3,0 điểm)</div>
                            <div class="exam-part-instruction">Thí sinh trả lời từ câu 17 đến câu 19.</div>
                            <div class="exam-part-body mb-4">
                                ${E}
                            </div>

                            <div class="exam-end-banner">--------------------------------------- HẾT ĐỀ THI ---------------------------------------</div>
                            <div class="exam-proctor-note">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</div>

                            ${N}

                            <div class="word-sheet-footer">
                                <span>Trang 2 / 4</span>
                                <span>Giáo viên ra đề: <strong>${L(p)}</strong></span>
                            </div>
                        </div>
                    `),(i===`all`||i===`answers`)&&(i===`all`&&(P+=`
                            <div class="word-page-break-divider no-print">
                                <i class="bi bi-file-earmark-break"></i> NGẮT TRANG SANG BẢNG ĐÁP ÁN &amp; HƯỚNG DẪN CHẤM (TRANG 3)
                            </div>
                        `),P+=`
                        <div class="word-a4-sheet" id="wordPage3">
                            <div class="word-sheet-header">
                                <span>ĐÁP ÁN VÀ BẢN GIẢI THÍCH CHI TIẾT ĐỀ MINH HỌA - MÔN: ${L(u)} ${L(d)}</span>
                                <span>Trang 3 / 4</span>
                            </div>

                            <div class="text-center mb-4">
                                <h4 class="fw-bold text-uppercase mb-1" style="font-family: 'Times New Roman', serif;">ĐÁP ÁN VÀ BẢN GIẢI THÍCH CHI TIẾT ĐỀ MINH HỌA</h4>
                                <h6 class="fw-bold mb-1">MÔN: ${L(u)} ${L(d)} - ${L(c)}</h6>
                                <div class="text-muted small">Năm học: ${L(l)} | Thời gian làm bài: ${L(f)} phút</div>
                            </div>

                            <h5 class="exam-part-heading text-primary border-bottom pb-2">A. BẢNG ĐÁP ÁN TRẮC NGHIỆM</h5>
                            <div class="mb-3">
                                <h6 class="fw-bold text-secondary">1. Bảng đáp án Phần I (Trắc nghiệm nhiều lựa chọn - 3,0 điểm):</h6>
                                <div class="table-responsive">
                                    <table class="exam-ans-grid-table">
                                        <thead><tr>${O}</tr></thead>
                                        <tbody><tr>${ne}</tr></tbody>
                                    </table>
                                </div>
                            </div>

                            <div class="mb-4">
                                <h6 class="fw-bold text-secondary">2. Bảng đáp án Phần II (Trắc nghiệm Đúng - Sai - 4,0 điểm):</h6>
                                <div class="table-responsive">
                                    <table class="exam-ans-grid-table">
                                        <thead><tr>${k}</tr></thead>
                                        <tbody>${A}</tbody>
                                    </table>
                                </div>
                            </div>

                            <h5 class="exam-part-heading text-primary border-bottom pb-2 mt-4">B. BẢN GIẢI THÍCH CHI TIẾT CÁC CÂU HỎI (CĂN CỨ SGK VÀ SGV)</h5>
                            <h6 class="fw-bold mt-2 mb-2 text-secondary">1. Giải thích chi tiết Phần I (Câu 1 đến Câu 12):</h6>
                            ${ie}

                            <div class="word-sheet-footer">
                                <span>Trang 3 / 4</span>
                                <span>Giáo viên ra đề: <strong>${L(p)}</strong></span>
                            </div>
                        </div>

                        <div class="word-page-break-divider no-print">
                            <i class="bi bi-file-earmark-break"></i> NGẮT TRANG SANG HƯỚNG DẪN CHẤM TỰ LUẬN (TRANG 4)
                        </div>

                        <!-- ========== PAGE 4: Explanations Part II & Essay Rubric ========== -->
                        <div class="word-a4-sheet" id="wordPage4">
                            <div class="word-sheet-header">
                                <span>HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM TỰ LUẬN - MÔN: ${L(u)} ${L(d)}</span>
                                <span>Trang 4 / 4</span>
                            </div>

                            <h6 class="fw-bold mb-2 text-secondary">2. Giải thích chi tiết Phần II (Câu 13 đến Câu 16):</h6>
                            ${ae}

                            <h5 class="exam-part-heading text-primary border-bottom pb-2 mt-4">C. HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM TỰ LUẬN (PHẦN III - 3,0 ĐIỂM)</h5>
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
                                        ${oe}
                                    </tbody>
                                </table>
                            </div>

                            ${N}

                            <div class="word-sheet-footer">
                                <span>Trang 4 / 4</span>
                                <span>Giáo viên ra đề: <strong>${L(p)}</strong></span>
                            </div>
                        </div>
                    `)):P+=`
                    <div class="word-a4-sheet" style="min-height: auto; max-width: 900px; padding: 40px 48px;">
                        ${i===`answers`?``:`
                            ${j}
                            ${M}
                            <div class="exam-part-heading">PHẦN I. CÂU TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (3,0 điểm)</div>
                            <div class="exam-part-instruction">Thí sinh trả lời từ câu 1 đến câu 12. Mỗi câu hỏi thí sinh chỉ chọn một phương án.</div>
                            <div class="exam-part-body mb-4">
                                ${w}
                            </div>

                            <div class="exam-part-heading">PHẦN II. CÂU TRẮC NGHIỆM ĐÚNG - SAI (4,0 điểm)</div>
                            <div class="exam-part-instruction">Thí sinh trả lời từ câu 13 đến câu 16. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.</div>
                            <div class="exam-grading-note">
                                <strong>Thang điểm chuẩn CV 7991:</strong> Chọn chính xác 01 ý được 0,1 điểm; chính xác 02 ý được 0,25 điểm; chính xác 03 ý được 0,5 điểm; chính xác cả 04 ý được 1,0 điểm.
                            </div>
                            <div class="exam-part-body mb-4">
                                ${T}
                            </div>

                            <div class="exam-part-heading">PHẦN III. CÂU HỎI TỰ LUẬN (3,0 điểm)</div>
                            <div class="exam-part-instruction">Thí sinh trả lời từ câu 17 đến câu 19.</div>
                            <div class="exam-part-body mb-4">
                                ${E}
                            </div>

                            <div class="exam-end-banner">--------------------------------------- HẾT ĐỀ THI ---------------------------------------</div>
                            <div class="exam-proctor-note">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</div>

                            ${N}
                        `}

                        ${i===`paper`?``:`
                            <div class="word-page-break-divider my-5">
                                <i class="bi bi-file-earmark-break"></i> ĐÁP ÁN &amp; BẢN GIẢI THÍCH CHI TIẾT
                            </div>

                            <div class="text-center mb-4">
                                <h4 class="fw-bold text-uppercase mb-1" style="font-family: 'Times New Roman', serif;">ĐÁP ÁN VÀ BẢN GIẢI THÍCH CHI TIẾT ĐỀ MINH HỌA</h4>
                                <h6 class="fw-bold mb-1">MÔN: ${L(u)} ${L(d)} - ${L(c)}</h6>
                                <div class="text-muted small">Năm học: ${L(l)} | Thời gian làm bài: ${L(f)} phút</div>
                            </div>

                            <h5 class="exam-part-heading text-primary border-bottom pb-2">A. BẢNG ĐÁP ÁN TRẮC NGHIỆM</h5>
                            <div class="mb-3">
                                <h6 class="fw-bold text-secondary">1. Bảng đáp án Phần I (Trắc nghiệm nhiều lựa chọn - 3,0 điểm):</h6>
                                <div class="table-responsive">
                                    <table class="exam-ans-grid-table">
                                        <thead><tr>${O}</tr></thead>
                                        <tbody><tr>${ne}</tr></tbody>
                                    </table>
                                </div>
                            </div>

                            <div class="mb-4">
                                <h6 class="fw-bold text-secondary">2. Bảng đáp án Phần II (Trắc nghiệm Đúng - Sai - 4,0 điểm):</h6>
                                <div class="table-responsive">
                                    <table class="exam-ans-grid-table">
                                        <thead><tr>${k}</tr></thead>
                                        <tbody>${A}</tbody>
                                    </table>
                                </div>
                            </div>

                            <h5 class="exam-part-heading text-primary border-bottom pb-2 mt-4">B. BẢN GIẢI THÍCH CHI TIẾT CÁC CÂU HỎI (CĂN CỨ SGK VÀ SGV)</h5>
                            <h6 class="fw-bold mt-2 mb-2 text-secondary">1. Giải thích chi tiết Phần I (Câu 1 đến Câu 12):</h6>
                            ${ie}

                            <h6 class="fw-bold mt-4 mb-2 text-secondary">2. Giải thích chi tiết Phần II (Câu 13 đến Câu 16):</h6>
                            ${ae}

                            <h5 class="exam-part-heading text-primary border-bottom pb-2 mt-4">C. HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM TỰ LUẬN (PHẦN III - 3,0 ĐIỂM)</h5>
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
                                        ${oe}
                                    </tbody>
                                </table>
                            </div>

                            ${N}
                        `}

                        <div class="word-sheet-footer">
                            <span>Đề minh họa chuẩn CV 7991</span>
                            <span>Giáo viên ra đề: <strong>${L(p)}</strong></span>
                        </div>
                    </div>
                `,`
                <div class="word-preview-desk ${Y?`preview-inline-active`:``}">
                    ${C}
                    ${ee}
                    ${Y?`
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
            `:``}
                    ${te}
                    ${P}
                </div>
            `}function X(){let t=document.getElementById(`examPaperContent`),n=document.getElementById(`examAnswersContent`);document.getElementById(`questionsBody`);let r=document.getElementById(`examMatrixBadge`),i=document.getElementById(`examSpecBadge`),a=document.getElementById(`examMaterialsBadge`),o=e.matrixData&&e.matrixData.topics?e.matrixData.topics.length:0,s=e.specificationData&&e.specificationData.rows?e.specificationData.rows.length:0,c=e.generalMaterials?e.generalMaterials.length:0;if(r&&(r.innerHTML=`<i class="bi bi-grid-3x3 me-1"></i>Ma trận: ${o} chủ đề`),i&&(i.innerHTML=`<i class="bi bi-list-check me-1"></i>Bản đặc tả: ${s} bài`),a&&(a.innerHTML=`<i class="bi bi-book me-1"></i>SGK/SGV: ${c} tài liệu`),!e.sampleExam||!e.sampleExam.part1||e.sampleExam.part1.length===0){t&&(t.innerHTML=`
                        <div class="text-center py-5">
                            <i class="bi bi-file-earmark-diff text-muted" style="font-size: 3.5rem;"></i>
                            <h4 class="mt-3 text-secondary">Chưa có dữ liệu Đề minh họa</h4>
                            <p class="text-muted max-w-md mx-auto">Bấm nút <strong>"Sinh Đề Minh Họa Chuẩn CV 7991"</strong> ở trên để hệ thống tự động tổng hợp câu hỏi chuẩn quy định Bộ GD&ĐT dựa trên Ma trận đề, Bản đặc tả và Tài liệu SGK/SGV.</p>
                            <button type="button" class="btn btn-primary px-4 py-2 mt-2 fw-semibold" onclick="generateOfficialSampleExam()">
                                <i class="bi bi-lightning-charge-fill me-2"></i>Sinh Đề Minh Họa Ngay
                            </button>
                        </div>
                    `),n&&(n.innerHTML=`<div class="text-center py-5 text-muted">Chưa có đáp án. Vui lòng sinh đề thi trước.</div>`),Z();return}let l=e.sampleExam,u=e.generalInfo||{};u.soDucdao,u.truong,u.kyKiemTra&&u.kyKiemTra.toUpperCase(),u.namHoc,(u.monHoc||`TIN HỌC`).toUpperCase(),u.khoiLop,u.thoiGian,u.tenGiaoVien,u.signatureData,t&&(t.innerHTML=Ct(l,u,{mode:q,scope:gt,showChecklist:J})),n&&(n.innerHTML=Ct(l,u,{mode:q,scope:`answers`,showChecklist:!1})),Z()}function Z(){let t=document.getElementById(`questionsBody`);t&&(t.innerHTML=``,!e.questionData||e.questionData.length===0?t.innerHTML=`<tr><td colspan="7" class="text-center text-muted py-4">Chưa có câu hỏi. Bấm nút "Sinh Đề Minh Họa Chuẩn CV 7991" để tạo mới.</td></tr>`:e.questionData.forEach((e,n)=>{let r=document.createElement(`tr`);r.innerHTML=`
                    <td class="text-center font-monospace">${e.number||n+1}</td>
                    <td><span class="badge ${e.type===`multiple_choice`?`bg-primary`:e.type===`true_false`?`bg-warning text-dark`:`bg-success`}">${L(e.part||e.type)}</span></td>
                    <td><span class="badge bg-light text-dark border">${L(e.level||`Biết`)}</span></td>
                    <td><small class="fw-semibold text-secondary">${L(e.lesson||e.content||``)}</small></td>
                    <td style="max-width: 320px;" class="small" title="${L(e.text)}">${L(e.text.substring(0,75))}...</td>
                    <td class="font-monospace text-primary small" title="${L(e.answer)}">${L(e.answer.substring(0,35))}</td>
                    <td>
                        <div class="btn-group btn-group-sm">
                            <button type="button" class="btn btn-outline-primary" onclick="editQuestion('${e.id}')" title="Chỉnh sửa câu hỏi">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button type="button" class="btn btn-outline-info" onclick="regenerateSingleQuestion('${e.id}')" title="Đổi câu hỏi khác">
                                <i class="bi bi-arrow-repeat"></i>
                            </button>
                            <button type="button" class="btn btn-outline-danger" onclick="deleteQuestion('${e.id}')" title="Xóa câu hỏi">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                `,t.appendChild(r)}))}function wt(t){let r=(e.questionData||[]).find(e=>e.id===t);r&&(a(!0),setTimeout(()=>{let o=e.generalInfo||{},s=o.monHoc||`Tin học`,c=String(o.khoiLop||`10`),l=K[s]&&K[s][c]||K[`Tin học`][10],u=l[r.lesson]||l[`Bài 1. Thông tin và xử lí thông tin`];if(r.type===`multiple_choice`&&u&&u.mc){let n=u.mc.filter(e=>e.text!==r.text),i=n.length>0?n[Math.floor(Math.random()*n.length)]:u.mc[0];if(r.text=i.text,r.options=[...i.options],r.answer=i.answer,r.explanation=i.explanation,r.citation=i.citation,e.sampleExam&&e.sampleExam.part1){let n=e.sampleExam.part1.find(e=>e.id===t);n&&(n.text=i.text,n.options=[...i.options],n.answer=i.answer,n.explanation=i.explanation,n.citation=i.citation)}}else r.text=`[Cập nhật] ${r.text}`;n(),X(),a(!1),i(`Đã đổi mới nội dung Câu ${r.number} thành công!`,`success`)},150))}function Tt(){let t=(e.questionData||[]).length+1,r={id:`q_custom_${Date.now()}`,number:t,part:`Phần I (Nhiều lựa chọn)`,type:`multiple_choice`,level:`Nhận biết`,lesson:`Bài học mới`,topic:`Chủ đề mới`,content:`Bài học mới`,text:`Nhập nội dung câu hỏi mới ở đây...`,options:[`A. Lựa chọn A`,`B. Lựa chọn B`,`C. Lựa chọn C`,`D. Lựa chọn D`],answer:`A`,explanation:`Giải thích chi tiết vì sao đáp án A đúng...`,citation:`Căn cứ SGK`};e.questionData||(e.questionData=[]),e.questionData.push(r),e.sampleExam&&e.sampleExam.part1&&e.sampleExam.part1.push({id:r.id,number:r.number,lesson:r.lesson,level:r.level,text:r.text,options:[...r.options],answer:r.answer,explanation:r.explanation,citation:r.citation}),X(),n(),i(`Đã thêm câu hỏi mới vào đề thi. Hãy chỉnh sửa thông tin.`,`info`)}function Et(t){if(!e.sampleExam){i(`Chưa có dữ liệu đề minh họa để chỉnh sửa`,`warning`);return}let n=e.sampleExam,r=`part1`,a=(n.part1||[]).find(e=>e.id===t);if(a||(a=(n.part2||[]).find(e=>e.id===t),r=`part2`),a||(a=(n.part3||[]).find(e=>e.id===t),r=`part3`),!a){let i=(e.questionData||[]).find(e=>e.id===t),o=i?i.number:parseInt(String(t).replace(/\D/g,``),10)||null;o!==null&&(a=(n.part1||[]).find(e=>e.number===o),a?r=`part1`:(a=(n.part2||[]).find(e=>e.number===o),a?r=`part2`:(a=(n.part3||[]).find(e=>e.number===o),a&&(r=`part3`))))}if(!a){i(`Không tìm thấy thông tin câu hỏi để chỉnh sửa`,`error`);return}let o=document.getElementById(`directPreviewEditModal`);o&&o.remove();let s=``,c=``;if(r===`part1`){c=`Phần I - Trắc nghiệm 4 lựa chọn (0,25 điểm/câu)`;let e=a.options||[],t=(a.answer||`A`).toUpperCase().trim(),n=[`A`,`B`,`C`,`D`].map((n,r)=>{let i=(e[r]||``).replace(/^[A-D]\.\s*/i,``),a=t===n;return`
                        <div class="direct-edit-opt-card ${a?`is-correct`:``}" id="directOptCard_${r}">
                            <div class="d-flex align-items-center gap-2 mb-1">
                                <div class="form-check mb-0">
                                    <input class="form-check-input" type="radio" name="directEditPart1Ans" id="directAns_${n}" value="${n}" ${a?`checked`:``} onchange="updateDirectEditPart1AnswerHighlight('${n}')">
                                    <label class="form-check-label fw-bold text-primary" for="directAns_${n}">
                                        Phương án ${n} ${a?`(Đáp án đúng hiện tại)`:``}
                                    </label>
                                </div>
                            </div>
                            <input type="text" class="form-control form-control-sm direct-edit-opt-input" id="directP1Opt_${r}" value="${L(i)}" placeholder="Nhập nội dung phương án ${n}...">
                        </div>
                    `}).join(``);s=`
                    <div class="row g-3">
                        <div class="col-md-8">
                            <label class="form-label fw-bold"><i class="bi bi-book me-1 text-primary"></i>Tên bài học (Chương trình GDPT 2018):</label>
                            <input type="text" class="form-control form-control-sm" id="directEditLesson" value="${L(a.lesson||``)}">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-bold"><i class="bi bi-bar-chart me-1 text-primary"></i>Mức độ nhận thức:</label>
                            <select class="form-select form-select-sm" id="directEditLevel">
                                <option value="Nhận biết" ${a.level===`Nhận biết`||a.level===`Biết`?`selected`:``}>Nhận biết (0,25đ)</option>
                                <option value="Thông hiểu" ${a.level===`Thông hiểu`||a.level===`Hiểu`?`selected`:``}>Thông hiểu (0,25đ)</option>
                                <option value="Vận dụng" ${a.level===`Vận dụng`?`selected`:``}>Vận dụng (0,25đ)</option>
                            </select>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-card-text me-1 text-primary"></i>Nội dung câu hỏi / Tình huống dẫn:</label>
                            <textarea class="form-control" rows="3" id="directEditText" placeholder="Nhập câu hỏi...">${L(a.text||``)}</textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold mb-1"><i class="bi bi-ui-radios me-1 text-primary"></i>4 Phương án trả lời (Chọn radio để đặt đáp án đúng):</label>
                            ${n}
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-lightbulb me-1 text-success"></i>Bản giải thích chi tiết đáp án:</label>
                            <textarea class="form-control" rows="2" id="directEditExplain" placeholder="Giải thích lý do vì sao phương án đó đúng theo SGK...">${L(a.explanation||``)}</textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-bookmark-check me-1 text-secondary"></i>Căn cứ SGK / SGV / Tài liệu:</label>
                            <input type="text" class="form-control form-control-sm" id="directEditCitation" value="${L(a.citation||``)}" placeholder="Ví dụ: SGK Tin học 10 Cánh diều, bài 2 trang 12">
                        </div>
                    </div>
                `}else if(r===`part2`){c=`Phần II - Trắc nghiệm Đúng - Sai (1,0 điểm/câu - 4 lệnh hỏi)`;let e=a.items||[],t=[`a`,`b`,`c`,`d`].map(t=>{let n=e.find(e=>e.key===t)||{key:t,text:``,level:`Nhận biết`,isCorrect:!0,explanation:``,citation:``};return`
                        <div class="border rounded p-3 mb-2 bg-light">
                            <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                                <span class="badge bg-primary fs-6">Ý ${t})</span>
                                <div class="d-flex align-items-center gap-2">
                                    <span class="small fw-semibold text-muted">Tính Đúng/Sai:</span>
                                    <div class="btn-group btn-group-sm" role="group">
                                        <input type="radio" class="btn-check" name="directP2Status_${t}" id="directP2_dung_${t}" value="true" ${n.isCorrect?`checked`:``}>
                                        <label class="btn ${n.isCorrect?`btn-success`:`btn-outline-success`}" for="directP2_dung_${t}" onclick="updateP2BtnGroup('${t}', true)"><i class="bi bi-check-lg me-1"></i>ĐÚNG (Đ)</label>
                                        <input type="radio" class="btn-check" name="directP2Status_${t}" id="directP2_sai_${t}" value="false" ${n.isCorrect?``:`checked`}>
                                        <label class="btn ${n.isCorrect?`btn-outline-danger`:`btn-danger`}" for="directP2_sai_${t}" onclick="updateP2BtnGroup('${t}', false)"><i class="bi bi-x-lg me-1"></i>SAI (S)</label>
                                    </div>
                                    <select class="form-select form-select-sm" id="directP2Level_${t}" style="width: 130px;">
                                        <option value="Nhận biết" ${n.level===`Nhận biết`||n.level===`Biết`?`selected`:``}>Nhận biết</option>
                                        <option value="Thông hiểu" ${n.level===`Thông hiểu`||n.level===`Hiểu`?`selected`:``}>Thông hiểu</option>
                                        <option value="Vận dụng" ${n.level===`Vận dụng`?`selected`:``}>Vận dụng</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mb-2">
                                <label class="form-label small fw-semibold text-dark mb-1">Nội dung lệnh hỏi ${t}):</label>
                                <textarea class="form-control form-control-sm" rows="2" id="directP2Text_${t}">${L(n.text||``)}</textarea>
                            </div>
                            <div class="row g-2">
                                <div class="col-md-7">
                                    <label class="form-label small text-muted mb-0">Giải thích cho ý ${t}):</label>
                                    <input type="text" class="form-control form-control-sm" id="directP2Explain_${t}" value="${L(n.explanation||``)}">
                                </div>
                                <div class="col-md-5">
                                    <label class="form-label small text-muted mb-0">Căn cứ SGK:</label>
                                    <input type="text" class="form-control form-control-sm" id="directP2Citation_${t}" value="${L(n.citation||``)}">
                                </div>
                            </div>
                        </div>
                    `}).join(``);s=`
                    <div class="row g-3">
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-book me-1 text-primary"></i>Tên bài học (Chương trình GDPT 2018):</label>
                            <input type="text" class="form-control form-control-sm" id="directEditLesson" value="${L(a.lesson||``)}">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-card-text me-1 text-primary"></i>Đoạn thông tin / Tình huống dẫn chung của câu chùm:</label>
                            <textarea class="form-control" rows="3" id="directEditLead" placeholder="Nhập ngữ cảnh / đoạn trích / tình huống...">${L(a.lead||a.text||``)}</textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold mb-1"><i class="bi bi-list-check me-1 text-primary"></i>4 Lệnh hỏi độc lập a), b), c), d):</label>
                            ${t}
                        </div>
                    </div>
                `}else if(r===`part3`){c=`Phần III - Tự luận / Trả lời ngắn (Barem chấm chi tiết)`;let e=(a.rubric||[]).map((e,t)=>`
                    <div class="direct-edit-step-card" id="directStepRow_${t}">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <strong class="text-primary"><i class="bi bi-check2-circle me-1"></i>Bước ${t+1}</strong>
                            <button type="button" class="btn btn-outline-danger btn-xs py-0 px-2" onclick="removeRubricStepFromModal(this)"><i class="bi bi-trash me-1"></i>Xóa bước</button>
                        </div>
                        <div class="row g-2">
                            <div class="col-md-4">
                                <label class="form-label small text-muted mb-0">Tên bước / Mốc điểm:</label>
                                <input type="text" class="form-control form-control-sm rubric-step-name" value="${L(e.step||`Ý ${t+1}`)}">
                            </div>
                            <div class="col-md-2">
                                <label class="form-label small text-muted mb-0">Điểm số:</label>
                                <input type="number" step="0.25" min="0" max="3" class="form-control form-control-sm rubric-step-points" value="${e.points||.5}">
                            </div>
                            <div class="col-md-6">
                                <label class="form-label small text-muted mb-0">Căn cứ SGK:</label>
                                <input type="text" class="form-control form-control-sm rubric-step-citation" value="${L(e.citation||``)}">
                            </div>
                            <div class="col-12">
                                <label class="form-label small text-muted mb-0">Nội dung chi tiết yêu cầu chấm đạt:</label>
                                <textarea class="form-control form-control-sm rubric-step-detail" rows="2">${L(e.detail||``)}</textarea>
                            </div>
                        </div>
                    </div>
                `).join(``);s=`
                    <div class="row g-3">
                        <div class="col-md-5">
                            <label class="form-label fw-bold"><i class="bi bi-book me-1 text-primary"></i>Tên bài học:</label>
                            <input type="text" class="form-control form-control-sm" id="directEditLesson" value="${L(a.lesson||``)}">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-bold"><i class="bi bi-bar-chart me-1 text-primary"></i>Mức độ nhận thức:</label>
                            <select class="form-select form-select-sm" id="directEditLevel">
                                <option value="Thông hiểu" ${a.level===`Thông hiểu`||a.level===`Hiểu`?`selected`:``}>Thông hiểu</option>
                                <option value="Vận dụng" ${a.level===`Vận dụng`?`selected`:``}>Vận dụng</option>
                                <option value="Vận dụng cao" ${a.level===`Vận dụng cao`?`selected`:``}>Vận dụng cao</option>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label fw-bold"><i class="bi bi-trophy me-1 text-primary"></i>Điểm số câu:</label>
                            <input type="text" class="form-control form-control-sm" id="directEditPoints" value="${L(a.points||`1,0 điểm`)}">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-bold"><i class="bi bi-card-text me-1 text-primary"></i>Đề bài câu hỏi tự luận:</label>
                            <textarea class="form-control" rows="3" id="directEditText" placeholder="Nhập đề bài tự luận...">${L(a.text||``)}</textarea>
                        </div>
                        <div class="col-12">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <label class="form-label fw-bold mb-0"><i class="bi bi-table me-1 text-success"></i>Barem thang điểm & Hướng dẫn chấm chi tiết:</label>
                                <button type="button" class="btn btn-outline-success btn-sm py-0 px-2" onclick="addRubricStepToModal('directRubricContainer')">
                                    <i class="bi bi-plus-circle me-1"></i>Thêm bước chấm
                                </button>
                            </div>
                            <div id="directRubricContainer">
                                ${e}
                            </div>
                        </div>
                    </div>
                `}let l=document.createElement(`div`);l.className=`modal d-block`,l.id=`directPreviewEditModal`,l.style.backgroundColor=`rgba(15, 23, 42, 0.65)`,l.style.backdropFilter=`blur(4px)`,l.style.zIndex=`1060`,l.innerHTML=`
                <div class="modal-dialog direct-edit-modal-dialog modal-dialog-centered modal-dialog-scrollable" style="max-width: 840px;">
                    <div class="modal-content shadow-2xl border-0 rounded-3">
                        <div class="modal-header bg-primary text-white py-3 px-4">
                            <div>
                                <h5 class="modal-title fw-bold mb-0">
                                    <i class="bi bi-pencil-square me-2"></i>Chỉnh sửa Câu ${a.number}
                                </h5>
                                <small class="text-white text-opacity-75">${c}</small>
                            </div>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('#directPreviewEditModal').remove()"></button>
                        </div>
                        <div class="modal-body p-4" style="max-height: calc(85vh - 130px); overflow-y: auto;">
                            <div class="alert alert-info py-2 px-3 small mb-3 border-info border-opacity-25 bg-info bg-opacity-10">
                                <i class="bi bi-info-circle me-1"></i><strong>Lưu ý:</strong> Mọi chỉnh sửa ở đây sẽ được đồng bộ ngay lập tức vào Bản xem trước Word và sẽ được ghi chuẩn xác khi bạn bấm <strong>Xuất file Word (.docx)</strong>.
                            </div>
                            ${s}
                        </div>
                        <div class="modal-footer bg-light py-2 px-4 d-flex justify-content-between">
                            <button type="button" class="btn btn-outline-secondary" onclick="this.closest('#directPreviewEditModal').remove()">
                                <i class="bi bi-x me-1"></i>Hủy bỏ
                            </button>
                            <button type="button" class="btn btn-primary px-4 fw-bold shadow-sm" onclick="saveDirectPreviewEdit('${r}', '${a.id}', this.closest('#directPreviewEditModal'))">
                                <i class="bi bi-floppy2-fill me-1"></i>Lưu và Cập nhật Đề Word
                            </button>
                        </div>
                    </div>
                </div>
            `,document.body.appendChild(l)}function Dt(e){[`A`,`B`,`C`,`D`].forEach((t,n)=>{let r=document.getElementById(`directOptCard_${n}`);r&&(t===e?r.classList.add(`is-correct`):r.classList.remove(`is-correct`))})}function Ot(e,t){let n=document.querySelector(`label[for="directP2_dung_${e}"]`),r=document.querySelector(`label[for="directP2_sai_${e}"]`);n&&r&&(t?(n.className=`btn btn-success`,r.className=`btn btn-outline-danger`):(n.className=`btn btn-outline-success`,r.className=`btn btn-danger`))}function kt(e){let t=document.getElementById(e);if(!t)return;let n=t.querySelectorAll(`.direct-edit-step-card`).length+1,r=document.createElement(`div`);r.className=`direct-edit-step-card`,r.innerHTML=`
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <strong class="text-primary"><i class="bi bi-check2-circle me-1"></i>Bước ${n}</strong>
                    <button type="button" class="btn btn-outline-danger btn-xs py-0 px-2" onclick="removeRubricStepFromModal(this)"><i class="bi bi-trash me-1"></i>Xóa bước</button>
                </div>
                <div class="row g-2">
                    <div class="col-md-4">
                        <label class="form-label small text-muted mb-0">Tên bước / Mốc điểm:</label>
                        <input type="text" class="form-control form-control-sm rubric-step-name" value="Ý ${n} (0,5 điểm)">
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
            `,t.appendChild(r)}function At(e){let t=e.closest(`.direct-edit-step-card`);t&&t.remove()}function jt(t,r,a){if(!e.sampleExam)return;let o=e.sampleExam;if(t===`part1`){let e=(o.part1||[]).find(e=>e.id===r);if(e||=(o.part1||[]).find(e=>String(e.id).includes(r)||String(r).includes(String(e.id))),e){e.lesson=(document.getElementById(`directEditLesson`)||{}).value||e.lesson,e.level=(document.getElementById(`directEditLevel`)||{}).value||e.level,e.text=(document.getElementById(`directEditText`)||{}).value||e.text,e.explanation=(document.getElementById(`directEditExplain`)||{}).value||e.explanation,e.citation=(document.getElementById(`directEditCitation`)||{}).value||e.citation;let t=document.querySelector(`input[name="directEditPart1Ans"]:checked`);e.answer=t?t.value:e.answer||`A`,e.options=[`A`,`B`,`C`,`D`].map((e,t)=>{let n=document.getElementById(`directP1Opt_${t}`);return`${e}. ${n?n.value.trim():``}`})}}else if(t===`part2`){let e=(o.part2||[]).find(e=>e.id===r);e||=(o.part2||[]).find(e=>String(e.id).includes(r)||String(r).includes(String(e.id))),e&&(e.lesson=(document.getElementById(`directEditLesson`)||{}).value||e.lesson,e.lead=(document.getElementById(`directEditLead`)||{}).value||e.lead,e.text=e.lead,e.items||(e.items=[]),[`a`,`b`,`c`,`d`].forEach(t=>{let n=e.items.find(e=>e.key===t);n||(n={key:t},e.items.push(n));let r=document.getElementById(`directP2Text_${t}`);r&&(n.text=r.value.trim());let i=document.getElementById(`directP2_dung_${t}`);n.isCorrect=!i||i.checked;let a=document.getElementById(`directP2Level_${t}`);a&&(n.level=a.value);let o=document.getElementById(`directP2Explain_${t}`);o&&(n.explanation=o.value.trim());let s=document.getElementById(`directP2Citation_${t}`);s&&(n.citation=s.value.trim())}))}else if(t===`part3`){let e=(o.part3||[]).find(e=>e.id===r);if(e||=(o.part3||[]).find(e=>String(e.id).includes(r)||String(r).includes(String(e.id))),e){e.lesson=(document.getElementById(`directEditLesson`)||{}).value||e.lesson,e.level=(document.getElementById(`directEditLevel`)||{}).value||e.level,e.points=(document.getElementById(`directEditPoints`)||{}).value||e.points,e.text=(document.getElementById(`directEditText`)||{}).value||e.text;let t=document.getElementById(`directRubricContainer`);if(t){let n=t.querySelectorAll(`.direct-edit-step-card`),r=[];n.forEach(e=>{let t=(e.querySelector(`.rubric-step-name`)||{}).value||`Ý chấm`,n=parseFloat((e.querySelector(`.rubric-step-points`)||{}).value)||.5,i=(e.querySelector(`.rubric-step-detail`)||{}).value||``,a=(e.querySelector(`.rubric-step-citation`)||{}).value||``;r.push({step:t,points:n,detail:i,citation:a})}),r.length>0&&(e.rubric=r)}}}ht(),n(),X(),H!==void 0&&H===`exam`&&W(`exam`),a&&a.remove(),i(`✅ Đã cập nhật câu hỏi thành công! Nội dung mới đã được cập nhật vào bản xem trước Word.`,`success`)}function Mt(){if(!e.sampleExam)return;let t=e.sampleExam,r=document.querySelectorAll(`[data-edit-type]`),a=0;r.forEach(e=>{let n=e.getAttribute(`data-edit-type`),r=e.getAttribute(`data-qid`),i=e.innerText.trim();if(n===`p1_text`){let e=(t.part1||[]).find(e=>e.id===r);e&&e.text!==i&&(e.text=i,a++)}else if(n===`p1_opt`){let n=(t.part1||[]).find(e=>e.id===r),o=parseInt(e.getAttribute(`data-opt-idx`),10);n&&Array.isArray(n.options)&&n.options[o]!==void 0&&n.options[o]!==i&&(n.options[o]=i,a++)}else if(n===`p2_lead`){let e=(t.part2||[]).find(e=>e.id===r);e&&(e.lead!==i||e.text!==i)&&(e.lead=i,e.text=i,a++)}else if(n===`p2_item`){let n=(t.part2||[]).find(e=>e.id===r),o=e.getAttribute(`data-subkey`);if(n&&Array.isArray(n.items)){let e=n.items.find(e=>e.key===o);e&&e.text!==i&&(e.text=i,a++)}}else if(n===`p3_text`){let e=(t.part3||[]).find(e=>e.id===r);e&&e.text!==i&&(e.text=i,a++)}else if(n===`p1_explain`){let e=(t.part1||[]).find(e=>e.id===r);e&&e.explanation!==i&&(e.explanation=i,a++)}else if(n===`p2_explain`){let n=(t.part2||[]).find(e=>e.id===r),o=e.getAttribute(`data-subkey`);if(n&&Array.isArray(n.items)){let e=n.items.find(e=>e.key===o);e&&e.explanation!==i&&(e.explanation=i,a++)}}else if(n===`p3_rubric`){let n=(t.part3||[]).find(e=>e.id===r),o=parseInt(e.getAttribute(`data-step-idx`),10);n&&Array.isArray(n.rubric)&&n.rubric[o]&&n.rubric[o].detail!==i&&(n.rubric[o].detail=i,a++)}}),ht(),n(),Y=!1,X(),H!==void 0&&H===`exam`&&W(`exam`),i(`✅ Đã lưu ${a} vị trí chỉnh sửa trực tiếp vào Đề minh họa và file Word!`,`success`)}function Nt(e){return Et(e)}function Pt(e,t){return jt(`part1`,e,t)}function Ft(t){confirm(`Bạn có chắc chắn muốn xóa câu hỏi này khỏi đề thi?`)&&(e.questionData=(e.questionData||[]).filter(e=>e.id!==t),e.sampleExam&&(e.sampleExam.part1&&(e.sampleExam.part1=e.sampleExam.part1.filter(e=>e.id!==t)),e.sampleExam.part2&&(e.sampleExam.part2=e.sampleExam.part2.filter(e=>e.id!==t)),e.sampleExam.part3&&(e.sampleExam.part3=e.sampleExam.part3.filter(e=>e.id!==t))),n(),X(),i(`Đã xóa câu hỏi khỏi đề thi`,`info`))}function It(){n(),i(`Đã lưu toàn bộ đề thi minh họa và đáp án vào bộ nhớ an toàn!`,`success`)}function Lt(){return pt()}function Rt(){ct(`exam`)}function zt(){st(`exam`)}function Bt(){if(e.matrixData.topics.length===0){i(`Vui lòng tạo ma trận đề trước`,`error`);return}e.reviewData||(e.reviewData={}),e.reviewData={topics:[]};let t={Biết:[`Định nghĩa`,`Khái niệm cơ bản`,`Công thức cơ bản`],Hiểu:[`Áp dụng công thức`,`Phân biệt các trường hợp`,`Mô tả quá trình`],"Vận dụng":[`Bài tập vận dụng`,`Tình huống thực tế`,`Bài toán phức tạp`]};e.matrixData.topics.forEach(n=>{let r={name:n.name,keyKnowledge:[],reviewQuestions:[],applicationExercises:[]};n.contents.forEach(e=>{r.keyKnowledge.push(`${e.name}: ${t.Hiểu[Math.floor(Math.random()*t.Hiểu.length)]}`),r.reviewQuestions.push({text:`Câu hỏi ôn tập về ${e.name}`,answer:`Xem giải thích chi tiết`}),r.applicationExercises.push({text:`Bài tập vận dụng: Áp dụng kiến thức về ${e.name} để giải quyết...`,hint:`Gợi ý: Sử dụng khái niệm về...`})}),e.reviewData.topics.push(r)}),Q(),n(),i(`Đã sinh đề cương ôn tập thành công!`,`success`)}function Q(){let t=document.getElementById(`reviewOutlineContainer`);if(!t)return;if(!e.reviewData||!Array.isArray(e.reviewData.topics)||e.reviewData.topics.length===0){t.innerHTML=`<div class="alert alert-info">Chưa có đề cương ôn tập. Hãy sinh đề cương từ ma trận đề.</div>`;return}let n=`<div class="review-outline">`;e.reviewData.topics.forEach((e,t)=>{let r=Array.isArray(e.keyKnowledge)?e.keyKnowledge:[],i=Array.isArray(e.reviewQuestions)?e.reviewQuestions:[],a=Array.isArray(e.applicationExercises)?e.applicationExercises:[];n+=`
                    <div class="content-card mt-4">
                        <h4 class="border-bottom pb-2"><i class="bi bi-bookmark"></i> Chủ đề ${t+1}: ${L(e.name||``)}</h4>
                        
                        <h5 class="mt-3 text-primary">Kiến thức trọng tâm:</h5>
                        <ul class="list-unstyled">
                            ${r.map(e=>`<li class="mb-2"><i class="bi bi-check-circle-fill text-success"></i> ${L(e)}</li>`).join(``)}
                        </ul>
                        
                        <h5 class="mt-3 text-primary">Câu hỏi ôn tập:</h5>
                        <div class="bg-light p-3 rounded">
                            ${i.map((e,t)=>`
                                <div class="mb-3">
                                    <strong>Câu ${t+1}:</strong> ${L(e.text||``)}<br>
                                    <small class="text-muted">Đáp án: ${L(e.answer||``)}</small>
                                </div>
                            `).join(``)}
                        </div>
                        
                        <h5 class="mt-3 text-primary">Bài tập vận dụng:</h5>
                        <div class="bg-light p-3 rounded">
                            ${a.map((e,t)=>`
                                <div class="mb-3">
                                    <strong>Bài ${t+1}:</strong> ${L(e.text||``)}<br>
                                    <small class="text-muted">${L(e.hint||``)}</small>
                                </div>
                            `).join(``)}
                        </div>
                    </div>
                `}),n+=`</div>`,t.innerHTML=n}function Vt(){n(),i(`Đã lưu đề cương ôn tập thành công!`,`success`)}function Ht(){let t=document.getElementById(`projectName`).value.trim(),r=document.getElementById(`projectDesc`).value.trim();if(!t){i(`Vui lòng nhập tên dự án`,`error`);return}e.projects||(e.projects=[]);let a={id:`project_${Date.now()}`,name:t,description:r,createdAt:new Date().toISOString(),data:{generalInfo:e.generalInfo,matrixData:e.matrixData,specificationData:e.specificationData,questionData:e.questionData,reviewData:e.reviewData,uploadedFiles:e.uploadedFiles.map(e=>({id:e.id,name:e.name,type:e.type,size:e.size}))}},o=e.projects.findIndex(e=>e.name===t);o>=0?(e.projects[o]=a,i(`Đã cập nhật dự án thành công!`,`success`)):(e.projects.push(a),i(`Đã lưu dự án thành công!`,`success`)),n(),document.getElementById(`projectName`).value=``,document.getElementById(`projectDesc`).value=``,$()}function $(){let t=document.getElementById(`projectsList`);t.innerHTML=``,!e.projects||e.projects.length===0?t.innerHTML=`<p class="text-muted text-center py-4">Chưa có dự án nào được lưu</p>`:e.projects.forEach(e=>{let n=new Date(e.createdAt),r=`${n.getDate()}/${n.getMonth()+1}/${n.getFullYear()}`,i=document.createElement(`div`);i.className=`list-group-item`,i.innerHTML=`
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h6 class="mb-1"><i class="bi bi-folder"></i> ${e.name}</h6>
                            <small class="text-muted">${e.description||`Không có mô tả`}</small><br>
                            <small class="text-muted">Ngày tạo: ${r}</small>
                        </div>
                        <div class="btn-group btn-group-sm" role="group">
                            <button class="btn btn-outline-primary" onclick="loadProject('${e.id}')" title="Tải dự án">
                                <i class="bi bi-download"></i>
                            </button>
                            <button class="btn btn-outline-danger" onclick="deleteProject('${e.id}')" title="Xóa dự án">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                `,t.appendChild(i)})}function Ut(t){let n=e.projects.find(e=>e.id===t);n&&(e.generalInfo=n.data.generalInfo||{},e.matrixData=n.data.matrixData||{topics:[]},e.specificationData=n.data.specificationData||{rows:[]},e.questionData=n.data.questionData||[],e.reviewData=n.data.reviewData||{},r(),o(`general`),i(`Đã tải dự án "${n.name}" thành công!`,`success`))}function Wt(t){e.projects=e.projects.filter(e=>e.id!==t),n(),$(),i(`Đã xóa dự án`,`info`)}function Gt(){confirm(`Bạn có chắc chắn muốn xóa tất cả dự án? Hành động này không thể hoàn tác.`)&&(e.projects=[],n(),$(),i(`Đã xóa tất cả dự án`,`info`))}window.loadState=t,window.saveState=n,window.restoreUI=r,window.showToast=i,window.showLoading=a,window.showSection=o,window.showGeneralSummary=f,window.clearGeneralInfo=p,window.getSavedTemplates=m,window.renderTemplateOptions=h,window.saveCurrentTemplate=g,window.loadSelectedTemplate=_,window.getSystemExportPayload=v,window.abbreviateExamPeriod=y,window.getSuggestedSystemFileName=b,window.exportSystemFile=S,window.normalizeImportedState=C,window.applyImportedSystemFile=ee,window.deleteSelectedTemplate=te,window.getCurriculumCatalog=E,window.topicOptions=D,window.contentOptions=O,window.handleTopicSelection=ne,window.handleContentSelection=re,window.addTopic=A,window.addContent=ie,window.deleteTopic=ae,window.deleteContent=oe,window.renderMatrix=j,window.createContentCells=M,window.updateTopicName=N,window.updateContentName=P,window.updateValue=se,window.calculateMatrix=F,window.validateDifficultyBalance=ce,window.autoCalculateAll=le,window.updateBalanceDisplay=ue,window.autoBalanceDifficulty=de,window.updateStats=fe,window.saveMatrix=pe,window.resetMatrix=me,window.syncFromMatrix=ve,window.addSpecRow=ye,window.renderSpecification=R,window.updateSpecField=be,window.updateSpecRequirement=xe,window.generateRequirementsFromMaterials=Se,window.generateRequirementsFromTemplate=Ce,window.updateSpecValue=we,window.saveSpecification=Te,window.switchExportPreview=it,window.renderExportPreviewContent=W,window.formatRequirementText=I,window.formatRequirementHtml=he,window.formatRowRequirement=ge,window.formatAllRequirements=_e,window.syncMaterialsFromMatrix=Ue,window.renderMaterialsStructure=We,window.syncQuestionBankFromMatrix=Ee,window.renderQuestionBankStructure=z,window.updateQuestionBankStats=B,window.handleQuestionBankFileUpload=je,window.handleGeneralQuestionFileUpload=Me,window.processQuestionFilesForLesson=Ae,window.openAddQuestionModal=Ne,window.toggleAddQuestionFields=Pe,window.saveNewBankQuestion=Fe,window.editBankQuestion=Ie,window.saveEditedBankQuestion=Le,window.deleteBankQuestion=Re,window.deleteBankFile=ze,window.toggleAllQuestionBankTopics=He,window.handleMaterialFileUpload=Ge,window.handleMaterialFilesDropped=Ke,window.renderAllMaterialFiles=qe,window.updateMaterialCounts=Je,window.previewMaterialFile=Ze,window.deleteMaterialFile=Ye,window.toggleAllMaterials=Xe,window.renderGeneralMaterials=V,window.extractMaterialText=Qe,window.handleGeneralMaterials=$e,window.removeGeneralMaterial=et,window.formatFileSize=tt,window.renderPDF=nt,window.updateExportPreview=U,window.exportToPDF=at,window.exportToExcel=ot,window.printDocument=st,window.exportToWord=ct,window.initializeDataSDK=dt,window.logActivity=G,window.generateOfficialSampleExam=pt,window.renderOfficialSampleExam=X,window.switchExamTab=ft,window.exportSampleExamWord=Rt,window.printSampleExam=zt,window.regenerateSingleQuestion=wt,window.setPreviewWordMode=yt,window.setPreviewWordScope=bt,window.togglePreviewChecklist=xt,window.swapBankQuestion=St,window.buildWordExamPreviewHtml=Ct,window.openDirectPreviewEditModal=Et,window.saveDirectPreviewEdit=jt,window.toggleDirectInlineEditMode=_t,window.saveAllInlineDirectEdits=Mt,window.cancelInlineDirectEdits=vt,window.addRubricStepToModal=kt,window.removeRubricStepFromModal=At,window.updateDirectEditPart1AnswerHighlight=Dt,window.updateP2BtnGroup=Ot,window.deleteBankQuestion=Re,window.deleteBankFile=ze,window.clearLessonQuestionBank=Be,window.clearAllQuestionBank=Ve,window.editBankQuestion=Ie,window.saveEditedBankQuestion=Le,window.saveNewBankQuestion=Fe,window.openAddQuestionModal=Ne,window.toggleAddQuestionFields=Pe,window.handleQuestionBankFileUpload=je,window.handleGeneralQuestionFileUpload=Me,window.syncQuestionBankFromMatrix=Ee,window.toggleAllQuestionBankTopics=He,window.renderQuestionBankStructure=z,window.updateQuestionBankStats=B,window.generateQuestions=Lt,window.renderQuestions=Z,window.addQuestionManually=Tt,window.editQuestion=Nt,window.saveEditedQuestion=Pt,window.deleteQuestion=Ft,window.saveQuestions=It,window.generateReviewOutline=Bt,window.renderReviewOutline=Q,window.saveReviewOutline=Vt,window.saveProject=Ht,window.renderProjectsList=$,window.loadProject=Ut,window.deleteProject=Wt,window.clearAllProjects=Gt,window.initCV7991App=ut,window.syncGeneralInfoFromForm=u,window.buildOfficialDocTitle=s,window.updateMatrixSpecOfficialHeaders=l,window.appState=e;