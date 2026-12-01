// Global Snackbar Utility with Undo Feature and Safe Message Sanitation
if (typeof window.showSnackbar !== 'function') {
    window.showSnackbar = function (message, undoCallback = null) {
        if (!message) return;

        // Sanitize message: handle Event objects, Error instances, and object payloads cleanly
        if (typeof message === 'object') {
            if (message && typeof message.message === 'string' && message.message.trim()) {
                message = message.message;
            } else if (message instanceof Event || (message && (message.target || message.type || message.preventDefault))) {
                if (message.detail && typeof message.detail === 'string' && message.detail.trim()) {
                    message = message.detail;
                } else {
                    return; // Suppress raw DOM Event objects passed to snackbar
                }
            } else {
                try {
                    message = JSON.stringify(message);
                } catch (e) {
                    message = String(message);
                }
            }
        } else {
            message = String(message);
        }

        if (!message || message.includes('[object ') || message === 'undefined' || message === 'null') {
            return; // Filter out [object Event], [object Object], null, undefined
        }

        let snackbar = document.getElementById('custom-snackbar');
        if (!snackbar) {
            snackbar = document.createElement('div');
            snackbar.id = 'custom-snackbar';
            snackbar.className = 'd-flex align-items-center text-white shadow-lg';
            snackbar.style.cssText = 'position: fixed; bottom: 24px; right: 24px; z-index: 10050; min-width: 320px; max-width: min(440px, calc(100vw - 32px)); padding: 13px 18px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.14); border-left: 4px solid #0078d4; background: rgba(30, 30, 30, 0.94); backdrop-filter: blur(20px) saturate(180%); -webkit-backdrop-filter: blur(20px) saturate(180%); box-shadow: 0 10px 32px rgba(0, 0, 0, 0.45), 0 2px 8px rgba(0, 0, 0, 0.2); font-family: "Segoe UI", system-ui, -apple-system, sans-serif; transform: translateX(calc(100% + 40px)); opacity: 0; pointer-events: none; transition: transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1), opacity 0.3s ease;';
            document.body.appendChild(snackbar);
        }

        const hasIcon = typeof message === 'string' && (message.includes('<i class=') || message.includes('<svg'));
        const iconHtml = hasIcon ? '' : '<i class="bi bi-bell-fill text-info fs-6 me-2 flex-shrink-0"></i>';

        snackbar.innerHTML = `
            <div class="d-flex w-100 justify-content-between align-items-center">
                <div class="d-flex align-items-center me-auto" style="gap: 6px;">
                    ${iconHtml}
                    <span style="font-size: 13.5px; line-height: 1.45; font-weight: 500;">${message}</span>
                </div>
                ${undoCallback ? '<button id="snackbar-undo-btn" class="btn btn-sm btn-warning fw-bold ms-3 px-2 py-1" style="font-size: 11px; border-radius: 4px;">UNDO</button>' : ''}
                <button type="button" id="snackbar-close-btn" class="btn-close btn-close-white ms-3" style="font-size: 10px;" aria-label="Close"></button>
            </div>
        `;

        // Reset position off-screen to the right and animate in smoothly like Windows toast notification
        snackbar.style.transition = 'none';
        snackbar.style.transform = 'translateX(calc(100% + 40px))';
        snackbar.style.opacity = '0';
        snackbar.style.pointerEvents = 'none';
        void snackbar.offsetWidth;
        snackbar.style.transition = 'transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1), opacity 0.3s ease';
        snackbar.style.transform = 'translateX(0)';
        snackbar.style.opacity = '1';
        snackbar.style.pointerEvents = 'auto';

        if (window.snackbarTimeout) clearTimeout(window.snackbarTimeout);

        const hide = () => {
            snackbar.style.transform = 'translateX(calc(100% + 40px))';
            snackbar.style.opacity = '0';
            snackbar.style.pointerEvents = 'none';
        };

        window.snackbarTimeout = setTimeout(hide, 5000);

        snackbar.onmouseenter = () => {
            if (window.snackbarTimeout) clearTimeout(window.snackbarTimeout);
        };
        snackbar.onmouseleave = () => {
            if (window.snackbarTimeout) clearTimeout(window.snackbarTimeout);
            window.snackbarTimeout = setTimeout(hide, 3000);
        };

        const closeBtn = document.getElementById('snackbar-close-btn');
        if (closeBtn) closeBtn.onclick = () => { clearTimeout(window.snackbarTimeout); hide(); };

        const undoBtn = document.getElementById('snackbar-undo-btn');
        if (undoBtn && typeof undoCallback === 'function') {
            undoBtn.onclick = () => { clearTimeout(window.snackbarTimeout); hide(); undoCallback(); };
        }
    };
}

// College 10-Year Class Hierarchy Helper
// Year 1 (School 8th) -> Year 8 (Mukhthasar) -> Year 9 & 10 (Muthawal)
function getCollegeClassDetails(yearVal, courseVal = '', trackVal = '') {
    const course = String(courseVal || '').trim();
    const isHifz = /hifz/i.test(course);
    const isMuthawalOnly = /muthaw?al/i.test(course) && !/shareeath/i.test(course);
    const track = String(trackVal || '').toLowerCase();

    let raw = String(yearVal || '').trim().toLowerCase();

    if (isHifz) {
        let num = parseInt(raw.replace(/[^0-9]/g, '')) || 1;
        if (num < 1) num = 1;
        if (num > 3) num = 3;
        return {
            collegeYear: num,
            maxYear: 3,
            courseName: 'Hifz',
            shortName: `Hifz Year ${num}`,
            academicLevel: `Year ${num}`,
            fullName: `Hifz - Year ${num}`,
            fullLabel: `Hifz - Year ${num} of 3`
        };
    }

    if (isMuthawalOnly) {
        const is1Year = track.includes('1-year') || track.includes('1 year') || track.includes('1 kollam');
        const is2Year = track.includes('2-year') || track.includes('2 year') || track.includes('2 kollam');

        if (is1Year) {
            return {
                collegeYear: 1,
                maxYear: 1,
                courseName: 'Muthawal',
                trackName: 'Direct 1-Year Fast Track',
                shortName: 'Muthawal 1-Year',
                academicLevel: '1-Year Specialization',
                fullName: 'Muthawal (1-Year Fast Track)',
                fullLabel: 'Muthawal 1-Year Specialization'
            };
        } else if (is2Year) {
            let num = parseInt(raw.replace(/[^0-9]/g, '')) || 1;
            if (num > 2) num = (num === 10 ? 2 : 1);
            if (num < 1) num = 1;
            return {
                collegeYear: num,
                maxYear: 2,
                courseName: 'Muthawal',
                trackName: 'Direct 2-Year Track',
                shortName: `Muthawal Year ${num}`,
                academicLevel: num === 2 ? 'Final Year' : '1st Year',
                fullName: `Muthawal (Direct 2-Year) - ${num === 2 ? 'Final Year' : '1st Year'}`,
                fullLabel: `Muthawal Direct 2-Yr (Year ${num} of 2)`
            };
        }
    }

    let num = 1;
    if (raw === '1' || raw === 'year 1') {
        num = isMuthawalOnly ? 9 : 1;
    } else if (raw === '2' || raw === 'year 2') {
        num = isMuthawalOnly ? 10 : 2;
    } else if (raw === '3' || raw === 'year 3') {
        num = 3;
    } else if (raw === '4' || raw === '+1' || raw === 'plus one') {
        num = 4;
    } else if (raw === '5' || raw === '+2' || raw === 'plus two') {
        num = 5;
    } else if (raw === '6' || raw === 'd1' || raw === 'degree 1') {
        num = 6;
    } else if (raw === '7' || raw === 'd2' || raw === 'degree 2') {
        num = 7;
    } else if (raw === '8' || raw === 'd3' || raw === 'mukhthasar') {
        num = 8;
    } else if (raw === '9' || raw.includes('muthawal 1') || raw.includes('muthaval 1')) {
        num = 9;
    } else if (raw === '10' || raw.includes('muthawal 2') || raw.includes('muthaval 2') || raw.includes('final')) {
        num = 10;
    } else {
        let p = parseInt(raw.replace(/[^0-9]/g, ''));
        if (!isNaN(p) && p >= 1 && p <= 10) num = p;
        else num = 1;
    }

    const classDefs = {
        1: { academic: 'School 8th Std', name: 'Year 1 (School 8th)', short: 'Year 1 (8th Std)' },
        2: { academic: 'School 9th Std', name: 'Year 2 (School 9th)', short: 'Year 2 (9th Std)' },
        3: { academic: 'School 10th / SSLC', name: 'Year 3 (SSLC / 10th)', short: 'Year 3 (SSLC)' },
        4: { academic: 'Plus One (+1)', name: 'Year 4 (Plus One / +1)', short: 'Year 4 (+1)' },
        5: { academic: 'Plus Two (+2)', name: 'Year 5 (Plus Two / +2)', short: 'Year 5 (+2)' },
        6: { academic: 'Degree 1st Year (D1)', name: 'Year 6 (Degree 1st Year)', short: 'Year 6 (D1)' },
        7: { academic: 'Degree 2nd Year (D2)', name: 'Year 7 (Degree 2nd Year)', short: 'Year 7 (D2)' },
        8: { academic: 'Degree 3rd Year / Mukhthasar', name: 'Year 8 (Mukhthasar)', short: 'Year 8 (Mukhthasar)' },
        9: { academic: 'Muthawal 1st Year', name: 'Year 9 (Muthawal 1st Year)', short: 'Year 9 (Muthawal 1)' },
        10: { academic: 'Muthawal 2nd Year / Final', name: 'Year 10 (Muthawal Final)', short: 'Year 10 (Muthawal Final)' }
    };

    const def = classDefs[num] || classDefs[1];
    return {
        collegeYear: num,
        maxYear: 10,
        courseName: isMuthawalOnly ? 'Muthawal' : (course || 'Shareeath'),
        trackName: '10-Year Track',
        shortName: def.short,
        academicLevel: def.academic,
        fullName: def.name,
        fullLabel: `${def.name} of 10`
    };
}

// Page Preloader & Async Loader Controller
window.hidePageLoader = function () {
    const loader = document.getElementById('page-loader');
    if (loader) {
        loader.classList.add('hidden');
        setTimeout(() => {
            if (loader.classList.contains('hidden')) {
                loader.style.display = 'none';
            }
        }, 500);
    }
};

window.showPageLoader = function () {
    const loader = document.getElementById('page-loader');
    if (loader) {
        loader.style.display = 'flex';
        void loader.offsetWidth;
        loader.classList.remove('hidden');
    }
};

if (document.readyState === 'complete') {
    window.hidePageLoader();
} else {
    window.addEventListener('load', window.hidePageLoader);
    setTimeout(window.hidePageLoader, 1200);
}

async function logout() {
    try {
        await fetch(getApiUrl('/api/student/logout'), { method: 'POST', credentials: 'include' });
    } catch (e) { }
    sessionStorage.removeItem('active_student_session');
    sessionStorage.removeItem('active_student_data');
    window.location.href = "/";
}

// --- Dynamic Rounded Favicon (Browser Tab Icon) ---
(function makeFaviconRound() {
    const favicon = document.querySelector("link[rel*='icon']");
    if (!favicon) return;

    const img = new Image();
    img.src = favicon.href;
    img.onload = function () {
        const canvas = document.createElement('canvas');
        canvas.width = img.width || 64;
        canvas.height = img.height || 64;
        const ctx = canvas.getContext('2d');

        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        favicon.href = canvas.toDataURL('image/png');
    };
})();

// Helper function for consistent data access, similar to admin.js
function getStudentProp(student, keys) {
    if (!student) return undefined;
    for (const key of keys) {
        if (student[key] !== undefined && student[key] !== null) {
            return student[key];
        }
    }
    return undefined;
}

const getApiUrl = (endpoint) => {
    // Use relative paths for API calls. This works for both local and deployed environments.
    // Example: /api/settings
    return endpoint;
};

document.addEventListener('DOMContentLoaded', async () => {
    let activeEnroll = sessionStorage.getItem('active_student_session');

    if (!activeEnroll) {
        alert("Please log in to access the portal.");
        window.location.href = "/";
        return;
    }

    let studentsDb = [];
    let resultsDb = [];
    let student = null;

    // Data container accessible across all sections
    let data = { students: [], results: [], progressCards: {}, examTimetable: [] };

    // Fast Client-Side Session Cache (Reduces server counter load during active session)
    let useCached = false;
    const cachedDataStr = sessionStorage.getItem('anwariyya_student_portal_data_cache');
    const cacheTimeStr = sessionStorage.getItem('anwariyya_student_portal_cache_time');
    const now = Date.now();

    if (cachedDataStr && cacheTimeStr && (now - parseInt(cacheTimeStr, 10) < 60000)) {
        try {
            data = JSON.parse(cachedDataStr) || {};
            studentsDb = data.students || [];
            resultsDb = data.results || [];
            student = studentsDb.find(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo'])).toLowerCase() === activeEnroll.toLowerCase());
            if (student) useCached = true;
        } catch (e) { }
    }

    if (!useCached) {
        try {
            const response = await fetch(getApiUrl('/api/student/me'), { credentials: 'include' });
            if (response.ok) {
                const resData = await response.json();
                if (resData.success && resData.student) {
                    student = resData.student;
                    activeEnroll = student.EnrollNo;
                    if (Array.isArray(resData.progressCard)) {
                        student.progressCard = resData.progressCard;
                    }
                    sessionStorage.setItem('active_student_data', JSON.stringify(student));
                }
            } else if (response.status === 401 || response.status === 403) {
                sessionStorage.removeItem('active_student_session');
                alert("Session expired. Please log in to access the portal.");
                window.location.href = "/";
                return;
            }
        } catch (err) {
            console.warn('Server unreachable. Loading session cache.');
        }
    }

    // Fallback 1: check active_student_data stored during login
    if (!student) {
        try {
            const savedData = sessionStorage.getItem('active_student_data');
            if (savedData) student = JSON.parse(savedData);
        } catch (e) { }
    }

    // Fallback 2: check localStorage student cache
    if (!student) {
        try {
            const localList = JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];
            student = localList.find(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo'])).toLowerCase() === activeEnroll.toLowerCase());
        } catch (e) { }
    }

    // Fallback 3: check results list
    if (!student && Array.isArray(resultsDb) && resultsDb.length > 0) {
        const rMatch = resultsDb.find(r => String(r.EnrollNo || r['Enroll No'] || r.RegNo || '').toLowerCase() === activeEnroll.toLowerCase());
        if (rMatch) {
            student = {
                Name: rMatch.Name || rMatch.StudentName || 'Student',
                EnrollNo: activeEnroll,
                Course: rMatch.Course || 'Shareeath',
                CurrentYear: rMatch.Year || '1'
            };
        }
    }

    // Fallback 4: construct minimal active student profile
    if (!student) {
        student = {
            Name: 'Student (' + activeEnroll + ')',
            EnrollNo: activeEnroll,
            Course: 'Shareeath',
            CurrentYear: '1'
        };
    }
    const isFromResultsOnly = !student.Email && !student.Contact;

    const name = student.Name || student.StudentName || 'Unknown Student';
    const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '-';
    const course = getStudentProp(student, ['Course', 'course', 'Class', 'class']) || '-';
    const contact = student.Contact || student.Phone || student.Mobile || (isFromResultsOnly ? 'Not Available' : 'Not Provided');
    const email = student.Email || (isFromResultsOnly ? 'Not Available' : 'Not Provided');
    const address = student.Address || (isFromResultsOnly ? 'Not Available' : 'Not Provided');
    const dob = student.DOB || student.dob || student['Date of Birth'] || (isFromResultsOnly ? 'Not Available' : 'Not Provided');

    const classDetails = getCollegeClassDetails(student.CurrentYear, course, student.MuthawalTrack);
    const yearText = `${classDetails.fullName} (${classDetails.collegeYear} of ${classDetails.maxYear})`;

    const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    document.getElementById('navStudentName').innerText = name;
    document.getElementById('sideStudentName').innerText = name;
    document.getElementById('sideStudentEnroll').innerText = `Roll No: ${enroll}`;
    document.getElementById('sideStudentCourse').innerText = course;

    const studentAvatarImg = document.getElementById('studentAvatarImg');
    const avatarInitialsDiv = document.getElementById('avatarInitials');
    if (studentAvatarImg && avatarInitialsDiv) {
        if (student.photo) {
            studentAvatarImg.src = student.photo;
            studentAvatarImg.style.display = 'block';
            avatarInitialsDiv.classList.remove('d-flex');
            avatarInitialsDiv.classList.add('d-none');
        } else {
            avatarInitialsDiv.classList.remove('d-none');
            avatarInitialsDiv.classList.add('d-flex');
            avatarInitialsDiv.innerText = initials;
            studentAvatarImg.style.display = 'none';
        }
    }

    document.getElementById('detailName').innerText = name;
    document.getElementById('detailEnroll').innerText = enroll;
    document.getElementById('detailContact').innerText = contact;
    document.getElementById('detailEmail').innerText = email;
    document.getElementById('detailAddress').innerText = address;
    document.getElementById('detailDob').innerText = dob;
    document.getElementById('detailYear').innerText = yearText;

    // Render Student Hall Ticket in Hall Ticket Tab
    renderStudentHallTicketTab(student, data ? data.examTimetable : []);

    // Render Student ID Card in ID Card Tab
    const idCardTabContent = document.getElementById('idCardTabContent');
    if (idCardTabContent) {
        idCardTabContent.innerHTML = generateStudentIdCardHTML(student);
        initStudentPortalPhotoAdjuster(student);
    }

    // Bind Print My ID Card
    const printMyIdCardBtn = document.getElementById('printMyIdCardBtn');
    if (printMyIdCardBtn) {
        printMyIdCardBtn.addEventListener('click', () => {
            openPrintIdCardWindow(student);
        });
    }

    // Bind Download My ID Card PDF
    const downloadMyIdCardPdfBtn = document.getElementById('downloadMyIdCardPdfBtn');
    if (downloadMyIdCardPdfBtn) {
        downloadMyIdCardPdfBtn.addEventListener('click', () => {
            downloadStudentIdCardPDF(student);
        });
    }

    // Bind Quick ID Card Button in Left Sidebar
    const quickIdCardBtn = document.getElementById('quickIdCardBtn');
    if (quickIdCardBtn) {
        quickIdCardBtn.addEventListener('click', () => {
            const examTabEl = document.getElementById('exam-tab');
            if (examTabEl) {
                const mainTab = bootstrap.Tab.getOrCreateInstance(examTabEl);
                mainTab.show();
            }
            const idCardTabEl = document.getElementById('idcard-tab');
            if (idCardTabEl) {
                const tabInst = bootstrap.Tab.getOrCreateInstance(idCardTabEl);
                tabInst.show();
            }
        });
    }

    // Helper: Generate Student Bio-Data Print Document matching Official Bio-Data Format
    function generateStudentBioDataPrintHtml(student) {
        if (!student) return '';
        const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo', 'id']) || '-';
        const name = (getStudentProp(student, ['Name', 'StudentName']) || '-').trim();
        const nameMl = (getStudentProp(student, ['NameMl', 'nameMl', 'malayalamName']) || '').trim();
        const gender = (getStudentProp(student, ['Gender', 'gender']) || 'Male').trim();
        const dob = (getStudentProp(student, ['DOB', 'dob', 'Date of Birth']) || '-').trim();
        let age = '-';
        if (dob && dob !== '-') {
            const d = new Date(dob);
            if (!isNaN(d.getTime())) {
                const ageDiff = Date.now() - d.getTime();
                const ageDate = new Date(ageDiff);
                age = Math.abs(ageDate.getUTCFullYear() - 1970) + ' Yrs';
            }
        }
        const blood = (getStudentProp(student, ['BloodGroup', 'bloodGroup', 'Blood']) || '-').trim();
        const aadhaar = (getStudentProp(student, ['Aadhaar', 'aadhar', 'Aadhar', 'AadhaarNo']) || '-').trim();
        const course = (getStudentProp(student, ['Course', 'course']) || '-').trim();
        const yearVal = getStudentProp(student, ['CurrentYear', 'currentYear', 'Year', 'Class']) || 1;
        const classDetails = window.getCollegeClassDetails ? window.getCollegeClassDetails(yearVal, course) : { fullName: `Year ${yearVal}` };
        const yearText = `${classDetails.fullName || `Year ${yearVal}`}`;

        const residence = (getStudentProp(student, ['ResidenceStatus', 'residenceStatus', 'Residence']) || 'Hosteller').trim();
        const father = (getStudentProp(student, ['FatherName', 'fatherName', "Father's Name"]) || '-').trim();
        const fatherOcc = (getStudentProp(student, ['fatherOccupation', 'FatherOccupation']) || '-').trim();
        const mother = (getStudentProp(student, ['motherName', 'MotherName', "Mother's Name"]) || '-').trim();
        const house = (getStudentProp(student, ['houseName', 'HouseName']) || '-').trim();
        const contact = (getStudentProp(student, ['Contact', 'contact', 'Phone', 'Mobile']) || '-').trim();
        const altContact = (getStudentProp(student, ['AltContact', 'altContact', 'AltPhone']) || '-').trim();
        const email = (getStudentProp(student, ['Email', 'email']) || '-').trim();
        const place = (getStudentProp(student, ['Place', 'place']) || '-').trim();
        const district = (getStudentProp(student, ['District', 'district']) || '-').trim();
        const state = (getStudentProp(student, ['State', 'state']) || 'Kerala').trim();
        const pincode = (getStudentProp(student, ['Pincode', 'pincode']) || '-').trim();
        const address = (getStudentProp(student, ['Address', 'address']) || (house !== '-' ? `${house}, ${place}, ${district} - ${pincode}` : '-')).trim();

        const madrasa5 = (getStudentProp(student, ['madrasa5Name', 'madrasaName']) || '').trim();
        const madrasa7 = (getStudentProp(student, ['madrasa7Name']) || '').trim();
        const madrasa = [madrasa5 ? `Class 5: ${madrasa5}` : '', madrasa7 ? `Class 7: ${madrasa7}` : ''].filter(Boolean).join(' | ') || '-';
        const school = (getStudentProp(student, ['schoolName']) || '-').trim();
        const dars = (getStudentProp(student, ['darsName']) || '-').trim();
        const kithabs = (getStudentProp(student, ['learnedKithabs']) || '-').trim();

        const status = (getStudentProp(student, ['Status', 'status']) || 'Current Student').trim();
        const photo = getStudentProp(student, ['photo', 'Photo']);

        const photoHtml = photo
            ? `<div class="bio-photo-box"><img src="${photo}" alt="Student Photo"></div>`
            : `<div class="bio-photo-box bio-photo-placeholder">AFFIX RECENT<br>PASSPORT SIZE<br>PHOTO</div>`;

        return `<!DOCTYPE html>
<html>
<head>
    <title>Student Profile - ${enroll} - ${name}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;600;700&family=Amiri:wght@700;800&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 portrait; margin: 8mm 12mm; }
        * { box-sizing: border-box; }
        body { 
            font-family: 'Plus Jakarta Sans', Arial, sans-serif; 
            color: #000; 
            background: #fff; 
            margin: 0; 
            padding: 0; 
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important; 
        }
        .bio-page-container {
            border: 2px solid #000;
            padding: 14px 18px 12px 18px;
            min-height: 97vh;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .college-header-wrap {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #000;
            padding-bottom: 8px;
            margin-bottom: 10px;
        }

        .official-doc-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
            width: 100%;
            margin-bottom: 4px;
            z-index: 2;
        }
        .header-sl-box {
            display: flex;
            border: 1.5px solid #000000;
            height: 38px;
            width: 130px;
            flex-shrink: 0;
            background: #ffffff;
        }
        .header-sl-box .sl-tag {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            border-right: 1.5px solid #000000;
            padding: 1px 7px;
            font-size: 10px;
            font-weight: 800;
            line-height: 1.1;
            font-family: Arial, sans-serif;
            color: #000000;
            background: #ffffff;
            white-space: nowrap;
        }
        .header-sl-box .sl-val {
            flex-grow: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 700;
            color: #000000;
            font-family: Arial, sans-serif;
            padding: 0 4px;
            letter-spacing: 0.5px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .header-text-center {
            flex-grow: 1;
            text-align: center;
            padding: 0 8px;
        }
        .header-text-center .hdr-arabic {
            font-family: 'Amiri', 'Traditional Arabic', serif;
            font-size: 24px;
            font-weight: 800;
            line-height: 1.15;
            color: #000000;
            direction: rtl;
            margin-bottom: 1px;
        }
        .header-text-center .hdr-english {
            font-family: 'Times New Roman', Arial, sans-serif;
            font-size: 13.5px;
            font-weight: 800;
            letter-spacing: 0.5px;
            color: #000000;
            margin-bottom: 2px;
            text-transform: uppercase;
        }
        .header-text-center .hdr-address {
            font-family: Arial, sans-serif;
            font-size: 8.5px;
            font-weight: 700;
            color: #111111;
            letter-spacing: 0.2px;
            margin-bottom: 2px;
        }
        .header-text-center .hdr-contact {
            font-family: Arial, sans-serif;
            font-size: 8px;
            font-weight: 700;
            color: #111111;
            letter-spacing: 0.1px;
        }
        .header-logo-right {
            width: 70px;
            height: 70px;
            flex-shrink: 0;
            display: flex;
            justify-content: flex-end;
            align-items: center;
        }
        .header-logo-right img {
            width: 64px;
            height: 64px;
            object-fit: contain;
            border-radius: 50%;
        }
        .official-header-divider {
            border-bottom: 2px solid #000000;
            width: 100%;
            margin-top: 4px;
            margin-bottom: 8px;
            position: relative;
            z-index: 2;
        }
        .college-branding {
            display: flex;
            align-items: center;
            gap: 12px;
            flex: 1;
        }
        .college-logo-img {
            width: 68px;
            height: 68px;
            object-fit: cover;
            border-radius: 50%;
            border: 1.5px solid #000;
        }
        .college-titles {
            flex: 1;
        }
        .college-title-en {
            font-family: 'Times New Roman', Georgia, serif;
            font-size: 20px;
            font-weight: 800;
            letter-spacing: 0.8px;
            color: #000;
            margin: 0 0 2px 0;
            text-transform: uppercase;
        }
        .college-title-ml {
            font-family: 'Anek Malayalam', sans-serif;
            font-size: 13px;
            font-weight: 700;
            color: #222;
            margin-bottom: 3px;
        }
        .form-badge-title {
            display: inline-block;
            font-size: 10.5px;
            font-weight: 800;
            letter-spacing: 0.5px;
            background: #f0f0f0;
            border: 1.5px solid #000;
            padding: 2px 10px;
            border-radius: 3px;
            text-transform: uppercase;
        }
        .form-sub-ml {
            font-family: 'Anek Malayalam', sans-serif;
            font-size: 10px;
            font-weight: 600;
            color: #333;
            margin-top: 2px;
        }
        .bio-photo-box {
            width: 100px;
            height: 120px;
            border: 2px solid #000;
            background: #fff;
            overflow: hidden;
            text-align: center;
            flex-shrink: 0;
            margin-left: 10px;
        }
        .bio-photo-box img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }
        .bio-photo-placeholder {
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 9px;
            font-weight: 800;
            color: #555;
            padding: 6px;
            line-height: 1.3;
            background: #f9f9f9;
        }
        .section-heading {
            font-family: 'Times New Roman', Georgia, serif;
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 0.8px;
            text-transform: uppercase;
            color: #000;
            margin: 8px 0 5px 0;
            border-bottom: 1.5px solid #000;
            padding-bottom: 2px;
        }
        .bio-line {
            display: flex;
            align-items: flex-end;
            margin-bottom: 5px;
            font-size: 11.5px;
            line-height: 1.3;
        }
        .bio-row-2 {
            display: flex;
            gap: 14px;
            margin-bottom: 5px;
        }
        .bio-row-2 .bio-col {
            flex: 1;
            display: flex;
            align-items: flex-end;
            min-width: 0;
            font-size: 11.5px;
            line-height: 1.3;
        }
        .bio-lbl {
            font-weight: 700;
            color: #000;
            white-space: nowrap;
            margin-right: 6px;
            font-size: 11px;
        }
        .bio-val {
            flex: 1;
            border-bottom: 1px solid #000;
            padding-bottom: 1px;
            padding-left: 4px;
            font-weight: 600;
            color: #000;
            min-height: 16px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .bio-val.bold {
            font-weight: 800;
        }
        .bio-status-bar {
            margin: 8px 0 6px 0;
            border: 2px solid #000;
            background: #fdfdfd;
            padding: 5px 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .bio-status-text {
            font-size: 11.5px;
            font-weight: 800;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }
        .bio-status-ml {
            font-family: 'Anek Malayalam', sans-serif;
            font-size: 10.5px;
            font-weight: 600;
            color: #333;
            margin-left: 6px;
        }
        .bio-status-badge {
            font-size: 12.5px;
            font-weight: 800;
            border: 1.5px solid #000;
            padding: 2px 14px;
            background: #fff;
            letter-spacing: 0.6px;
            text-transform: uppercase;
        }
        .bio-cert-box {
            border: 1.5px solid #000;
            padding: 8px 12px;
            margin-top: 4px;
            background: #fff;
        }
        .bio-cert-text {
            font-family: 'Times New Roman', Georgia, serif;
            font-size: 10.5px;
            line-height: 1.35;
            color: #111;
            margin: 0 0 20px 0;
            text-align: justify;
        }
        .bio-cert-sigs {
            display: flex;
            justify-content: space-between;
            padding: 0 6px;
        }
        .bio-sig-col {
            width: 160px;
            text-align: center;
        }
        .bio-sig-line {
            border-top: 1px solid #000;
            padding-top: 3px;
            font-size: 10.5px;
            font-weight: 700;
            color: #000;
        }
    </style>
</head>
<body>
    <div class="bio-page-container">
        <div>
            <!-- Official Document Header (Unified Standard) -->
            <div class="official-doc-header">
                <div class="header-sl-box">
                    <div class="sl-tag">
                        <span>Sl</span>
                        <span>No.</span>
                    </div>
                    <div class="sl-val">${enroll}</div>
                </div>
                <div class="header-text-center">
                    <div class="hdr-arabic">الكلية الأنورية العربية</div>
                    <div class="hdr-english">ANWARIYYA ARABIC COLLEGE, POTTACHIRA</div>
                    <div class="hdr-address">MUEENABAD, BEEVIPADI, NELLAYA (P.O), PALAKKAD (DIST), KERALA – PIN : 679 335,</div>
                    <div class="hdr-contact">E-mail : anwariyya300@gmail.com &nbsp;&nbsp; Web : www.anwariyya.in &nbsp;&nbsp; Ph : 0466 - 2288 178, 9961 388 178</div>
                </div>
                <div class="header-logo-right">
                    <img src="../../../assets/images/image.png" class="college-logo-img" alt="College Crest" onerror="this.src='/assets/images/image.png'">
                </div>
            </div>
            <div class="official-header-divider"></div>

            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <div>
                    <div class="form-badge-title">Student Bio-Data Record</div>
                    <div class="form-sub-ml">വിദ്യാർത്ഥി വിവര ശേഖരണ രേഖ</div>
                </div>
                ${photoHtml}
            </div>

            <div class="section-heading">PERSONAL DATA</div>

            <div class="bio-line">
                <span class="bio-lbl">Name:</span>
                <span class="bio-val bold">${name.toUpperCase()}</span>
            </div>

            ${nameMl ? `
            <div class="bio-line">
                <span class="bio-lbl">Name in Malayalam:</span>
                <span class="bio-val" style="font-family:'Anek Malayalam', sans-serif;">${nameMl}</span>
            </div>` : ''}

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Gender:</span>
                    <span class="bio-val">${gender}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">Enrollment No:</span>
                    <span class="bio-val bold">${enroll}</span>
                </div>
            </div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Date of Birth:</span>
                    <span class="bio-val">${dob}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">Age:</span>
                    <span class="bio-val">${age}</span>
                </div>
            </div>

            <div class="bio-line">
                <span class="bio-lbl">Current Address:</span>
                <span class="bio-val">${address}</span>
            </div>

            <div class="bio-line">
                <span class="bio-lbl">Permanent Address:</span>
                <span class="bio-val">${address}</span>
            </div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Course / Program:</span>
                    <span class="bio-val bold">${course}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">Class / Year:</span>
                    <span class="bio-val">${yearText}</span>
                </div>
            </div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Place / City:</span>
                    <span class="bio-val">${place}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">District & State:</span>
                    <span class="bio-val">${district}${state ? `, ${state}` : ''}</span>
                </div>
            </div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Telephone / Mobile:</span>
                    <span class="bio-val">${contact}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">Alternative Contact:</span>
                    <span class="bio-val">${altContact}</span>
                </div>
            </div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Email Address:</span>
                    <span class="bio-val">${email}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">Blood Group:</span>
                    <span class="bio-val">${blood}</span>
                </div>
            </div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Father's Name:</span>
                    <span class="bio-val">${father}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">Occupation:</span>
                    <span class="bio-val">${fatherOcc}</span>
                </div>
            </div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Mother's Name:</span>
                    <span class="bio-val">${mother}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">House / Residence:</span>
                    <span class="bio-val">${house !== '-' ? house : residence}</span>
                </div>
            </div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Emergency Contact / Guardian:</span>
                    <span class="bio-val">${father !== '-' ? father : name}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">Contact No.:</span>
                    <span class="bio-val">${contact}</span>
                </div>
            </div>

            <div class="section-heading">EDUCATIONAL BACKGROUND</div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Madrasa Education:</span>
                    <span class="bio-val">${madrasa}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">School / High School:</span>
                    <span class="bio-val">${school}</span>
                </div>
            </div>

            <div class="bio-row-2">
                <div class="bio-col">
                    <span class="bio-lbl">Dars / Islamic Studies:</span>
                    <span class="bio-val">${dars}</span>
                </div>
                <div class="bio-col">
                    <span class="bio-lbl">Learned Kithabs:</span>
                    <span class="bio-val">${kithabs}</span>
                </div>
            </div>
        </div>

        <div>
            <div class="bio-status-bar">
                <div>
                    <span class="bio-status-text">CURRENT STUDENT STATUS:</span>
                    <span class="bio-status-ml">(വിദ്യാർത്ഥിയുടെ നിലവിലെ അഡ്മിഷൻ അവസ്ഥ)</span>
                </div>
                <div class="bio-status-badge">
                    ${status.toUpperCase()}
                </div>
            </div>

            <div class="bio-cert-box">
                <p class="bio-cert-text">
                    I hereby certify that the above information is true and correct to the best of my knowledge and belief. I also understand that any misrepresentation will be considered reason for cancellation of admission, withholding of results, or disciplinary action by the college authorities.
                </p>
                <div class="bio-cert-sigs">
                    <div class="bio-sig-col">
                        <div class="bio-sig-line">Date</div>
                    </div>
                    <div class="bio-sig-col">
                        <div class="bio-sig-line">Signature of Student / Guardian</div>
                    </div>
                    <div class="bio-sig-col">
                        <div class="bio-sig-line">Principal / College Seal</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;
    }

    // Handle Print Profile Details
    const printProfileBtn = document.getElementById('printProfileBtn');
    if (printProfileBtn) {
        printProfileBtn.addEventListener('click', () => {
            const docHTML = generateStudentBioDataPrintHtml(student);
            const printWindow = window.open('', '_blank', 'height=750,width=950');
            if (!printWindow) {
                alert("Popup blocker prevented printing. Please allow popups and try again.");
                return;
            }
            printWindow.document.open();
            printWindow.document.write(docHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(function () { printWindow.print(); }, 400);
        });
    }

    // --- Inbox / Messaging Logic ---
    const refreshMessagesBtn = document.getElementById('refreshMessagesBtn');
    if (refreshMessagesBtn) {
        refreshMessagesBtn.addEventListener('click', () => {
            loadMessages();
        });
    }

    const loadMessages = async () => {
        const accordionContainer = document.getElementById('messagesAccordion');
        const unreadBadge = document.getElementById('unreadMessagesBadge');
        if (!accordionContainer || !unreadBadge) return;

        let messagesList = [];
        let studentEnroll = String(enroll || '').trim().toLowerCase();

        try {
            const response = await fetch(getApiUrl(`/api/student/messages?enrollNo=${encodeURIComponent(enroll)}`));
            const dataRes = await response.json();
            if (dataRes.success && Array.isArray(dataRes.messages)) {
                messagesList = dataRes.messages;
            }
        } catch (err) {
            console.warn('API fetch failed for messages, checking local state:', err);
            const localMsgs = data.messages || [];
            messagesList = localMsgs.filter(m => m.recipient === 'all' || String(m.recipient).trim().toLowerCase() === studentEnroll)
                .map(m => ({
                    ...m,
                    isRead: Array.isArray(m.readBy) && m.readBy.map(e => String(e).toLowerCase()).includes(studentEnroll)
                }));
        }

        if (messagesList.length === 0) {
            accordionContainer.innerHTML = `
                    <div class="text-center py-4 text-muted">
                        <i class="bi bi-inbox display-4 mb-2 d-block text-secondary opacity-50"></i>
                        <p class="mb-0 fw-semibold">Your inbox is empty.</p>
                        <small class="text-muted">Messages and announcements from administration will appear here.</small>
                    </div>
                `;
            unreadBadge.style.display = 'none';
            return;
        }

        let unreadCount = 0;
        accordionContainer.innerHTML = '';
        messagesList.forEach(msg => {
            if (!msg.isRead) unreadCount++;
            const isUnreadClass = !msg.isRead ? 'fw-bold text-dark' : 'text-secondary';
            const badgeColor = !msg.isRead ? 'bg-primary' : 'bg-secondary';
            const msgDate = (msg.timestamp || msg.date) ? new Date(msg.timestamp || msg.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recent';

            accordionContainer.innerHTML += `
                    <div class="accordion-item border shadow-sm mb-2 rounded-2 overflow-hidden">
                        <h2 class="accordion-header" id="heading-${msg.id}">
                            <button class="accordion-button collapsed ${isUnreadClass}" type="button" data-bs-toggle="collapse" data-bs-target="#collapse-${msg.id}" aria-expanded="false" aria-controls="collapse-${msg.id}" data-message-id="${msg.id}" data-is-read="${msg.isRead}">
                                <div class="d-flex justify-content-between align-items-center w-100 pe-3">
                                    <div>
                                        <span class="badge ${badgeColor} me-2">${msgDate}</span>
                                        ${!msg.isRead ? '<span class="badge bg-danger me-2">NEW</span>' : ''}
                                        <span>${msg.subject}</span>
                                    </div>
                                </div>
                            </button>
                        </h2>
                        <div id="collapse-${msg.id}" class="accordion-collapse collapse" aria-labelledby="heading-${msg.id}" data-bs-parent="#messagesAccordion">
                            <div class="accordion-body bg-light p-3 fs-6 text-dark" style="white-space: pre-wrap; line-height: 1.6;">${msg.body}</div>
                        </div>
                    </div>
                `;
        });

        unreadBadge.innerText = unreadCount;
        unreadBadge.style.display = unreadCount > 0 ? 'inline-block' : 'none';

        // Add event listeners to mark as read on open
        accordionContainer.querySelectorAll('.accordion-button').forEach(button => {
            button.addEventListener('click', async () => {
                const messageId = button.getAttribute('data-message-id');
                const isRead = button.getAttribute('data-is-read') === 'true';
                if (!isRead) {
                    try {
                        await fetch(getApiUrl('/api/student/message/read'), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ messageId, enrollNo: enroll })
                        });
                    } catch (e) {
                        console.error('Failed to mark message read:', e);
                    }
                    button.setAttribute('data-is-read', 'true');
                    loadMessages();
                }
            });
        });
    };
    loadMessages();
    // Auto-refresh backend messages every 5 seconds
    setInterval(loadMessages, 5000);
    // Fetch and Display Full Progress Card & Student Results
    // 1. Permanent progress card records from student profile (NEVER deleted)
    const progressCardFromStudent = Array.isArray(student.progressCard) ? student.progressCard : [];

    // 2. Permanent progressCards from server storage
    const allProgressCards = data.progressCards || {};
    const progressCardFromDb = Array.isArray(allProgressCards[enroll.toLowerCase()]) ? allProgressCards[enroll.toLowerCase()] : [];

    // 3. Current active published results (if any)
    const activePublishedResults = resultsDb.filter(r => {
        return String(getStudentProp(r, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo'])).toLowerCase() === enroll.toLowerCase();
    });

    // Merge all sources by academic year so no result is ever lost, even if deleted from published results!
    const resultsMap = new Map();

    // First add permanent progress card records
    progressCardFromStudent.forEach(r => {
        const yr = String(r.CurrentYear || r.Year || r.year || r.Class || '1');
        resultsMap.set(yr, { ...r });
    });
    progressCardFromDb.forEach(r => {
        const yr = String(r.CurrentYear || r.Year || r.year || r.Class || '1');
        if (!resultsMap.has(yr)) {
            resultsMap.set(yr, { ...r });
        } else {
            resultsMap.set(yr, { ...resultsMap.get(yr), ...r });
        }
    });
    // Merge with published results if any
    activePublishedResults.forEach(r => {
        const yr = String(r.CurrentYear || r.Year || r.year || r.Class || '1');
        if (!resultsMap.has(yr)) {
            resultsMap.set(yr, { ...r });
        } else {
            resultsMap.set(yr, { ...resultsMap.get(yr), ...r });
        }
    });

    const allStudentResults = Array.from(resultsMap.values());

    // Sort chronologically for progress card: Year 1 -> Year 2 -> Year 3, etc.
    allStudentResults.sort((a, b) => {
        const yearA = parseInt(a.CurrentYear || a.Year || a.year || a.Class || 1);
        const yearB = parseInt(b.CurrentYear || b.Year || b.year || b.Class || 1);
        return yearA - yearB;
    });

    const resultsContainer = document.getElementById('myResultsContent');
    if (resultsContainer) {
        if (allStudentResults.length > 0) {
            function renderStudentProgressCardUI(filterYear = 'all') {
                let filteredResults = allStudentResults;
                if (filterYear !== 'all') {
                    filteredResults = allStudentResults.filter(r => String(r.CurrentYear || r.Year || r.year || r.Class) === filterYear);
                }

                // Build Year Filter Options
                const yearOptions = allStudentResults.map(r => {
                    const yVal = String(r.CurrentYear || r.Year || r.year || r.Class || '1');
                    return `<option value="${yVal}" ${filterYear === yVal ? 'selected' : ''}>Class / Year: ${yVal}</option>`;
                }).join('');

                // Calculate Cumulative Stats
                let cumulativePass = true;
                let totalSubjectsCount = 0;
                let passedSubjectsCount = 0;

                allStudentResults.forEach(res => {
                    for (const key in res) {
                        const lowerKey = key.trim().toLowerCase();
                            if (!['name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin', 'currentyear', 'appid', 'status', 'contact', 'email', 'address', 'photo', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno', 'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'].includes(lowerKey)) {
                                totalSubjectsCount++;
                                const markVal = res[key];
                                const numMark = parseFloat(markVal);
                                if (!isNaN(numMark)) {
                                    if (numMark >= 35) passedSubjectsCount++;
                                    else cumulativePass = false;
                                } else if (String(markVal).toLowerCase() === 'fail' || String(markVal).toLowerCase() === 'f') {
                                    cumulativePass = false;
                                } else {
                                    passedSubjectsCount++;
                                }
                            }
                        }
                    });

                let html = `
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 bg-light p-3 rounded-3 border">
                            <div class="d-flex align-items-center gap-2">
                                <label for="resultYearFilter" class="fw-bold small text-uppercase text-muted mb-0"><i class="bi bi-funnel me-1"></i>Filter Academic Year:</label>
                                <select id="resultYearFilter" class="form-select form-select-sm w-auto fw-bold border-secondary">
                                    <option value="all" ${filterYear === 'all' ? 'selected' : ''}>All Academic Years (Full Progress Card)</option>
                                    ${yearOptions}
                                </select>
                            </div>
                            <div>
                                <button id="printMyResultBtn" class="btn btn-sm btn-dark fw-bold"><i class="bi bi-printer me-1"></i> Print Progress Card</button>
                                <button id="downloadProgressCardBtn" class="btn btn-sm btn-primary ms-2 fw-bold"><i class="bi bi-file-earmark-pdf me-1"></i> Download Full Progress Card (PDF)</button>
                            </div>
                        </div>

                        <div class="alert ${cumulativePass ? 'alert-success' : 'alert-danger'} border-0 shadow-sm fw-bold mb-4">
                            <div class="d-flex justify-content-between align-items-center">
                                <span><i class="bi ${cumulativePass ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'} me-2 fs-5"></i>Overall Transcript Status: ${cumulativePass ? 'PASSED (Eligible for Promotion)' : 'FAILED (Requires Re-examination)'}</span>
                                <span class="badge bg-dark">${allStudentResults.length} Academic Years Recorded</span>
                            </div>
                        </div>
                        
                        <div id="progressCardList">
                    `;

                filteredResults.forEach((res, idx) => {
                    const rYear = res.CurrentYear || res.Year || res.year || res.Class || (idx + 1);
                    const isResEdited = Boolean(res.isEdited || res.edited || (res.editedSubjects && res.editedSubjects.length > 0));
                    let yearPass = true;
                    let yearHasNumeric = false;
                    let yearRows = '';

                    for (const key in res) {
                        const lowerKey = key.trim().toLowerCase();
                            if (!['name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin', 'currentyear', 'appid', 'status', 'contact', 'email', 'address', 'photo', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno', 'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'].includes(lowerKey)) {
                                const markVal = res[key];
                                const numMark = parseFloat(markVal);
                                let isFail = false;
                                if (!isNaN(numMark)) {
                                    yearHasNumeric = true;
                                    if (numMark < 35) { isFail = true; yearPass = false; }
                                } else if (String(markVal).toLowerCase() === 'fail' || String(markVal).toLowerCase() === 'f') {
                                    isFail = true; yearPass = false;
                                }

                                const isSubjectEdited = Boolean(res.editedSubjects && res.editedSubjects.includes(key));
                                const editedBadge = isSubjectEdited
                                    ? '<span class="badge bg-warning text-dark ms-2" style="font-size: 10px;"><i class="bi bi-pencil-fill me-1"></i>Edited</span>'
                                    : (isResEdited ? '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning ms-2" style="font-size: 10px;">Edited</span>' : '');

                                yearRows += `
                                    <tr>
                                        <td class="fw-semibold text-dark w-50">
                                            ${key}
                                            ${isSubjectEdited ? '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning ms-2" style="font-size: 10px;">Edited</span>' : ''}
                                        </td>
                                        <td class="${isFail ? 'text-danger fw-bold' : 'fw-bold'}">
                                            ${markVal} 
                                            ${isFail ? '<span class="badge bg-danger ms-2">FAIL</span>' : '<span class="badge bg-success ms-2">PASS</span>'}
                                            ${editedBadge}
                                        </td>
                                    </tr>
                                `;
                            }
                        }

                        html += `
                            <div class="card mb-4 border-secondary border-opacity-25 shadow-sm rounded-3 overflow-hidden">
                                <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center py-2 px-3">
                                    <h6 class="mb-0 fw-bold">
                                        <i class="bi bi-bookmark-star me-2 text-warning"></i>Class / Academic Year: ${rYear}
                                        ${isResEdited ? '<span class="badge bg-warning text-dark ms-2" style="font-size: 11px;"><i class="bi bi-pencil-fill me-1"></i>Edited</span>' : ''}
                                    </h6>
                                    <div class="d-flex align-items-center gap-2">
                                        ${isResEdited ? '<span class="badge bg-warning text-dark">Edited</span>' : ''}
                                        <span class="badge ${yearPass ? 'bg-success' : 'bg-danger'} text-uppercase">${yearPass ? 'PASSED' : 'FAILED'}</span>
                                    </div>
                                </div>
                                <div class="card-body p-0">
                                    <div class="table-responsive">
                                        <table class="table table-bordered table-hover mb-0">
                                            <thead class="table-light">
                                                <tr><th>Subject Name</th><th>Marks / Grade Status</th></tr>
                                            </thead>
                                            <tbody>
                                                ${yearRows.length > 0 ? yearRows : '<tr><td colspan="2" class="text-center text-muted p-3">No subject records available.</td></tr>'}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <div class="card-footer bg-light py-2 px-3 text-end">
                                    <span class="small fw-bold ${yearPass ? 'text-success' : 'text-danger'}">Year Status: ${yearPass ? 'PASS' : 'FAIL'}</span>
                                </div>
                            </div>
                        `;
                    });

                html += `</div>`;
                resultsContainer.innerHTML = html;

                // Bind Event Listener for Filter Dropdown
                const resultYearFilter = document.getElementById('resultYearFilter');
                if (resultYearFilter) {
                    resultYearFilter.addEventListener('change', (e) => {
                        renderStudentProgressCardUI(e.target.value);
                    });
                }

                // Bind Print My Result
                const printMyResultBtn = document.getElementById('printMyResultBtn');
                if (printMyResultBtn) {
                    printMyResultBtn.addEventListener('click', () => {
                        const pass = prompt("Please enter your password to confirm printing:");
                        if (pass === null) return;
                        const actualPass = student.Password || student.password || '';
                        const actualContact = String(student.Contact || student.contact || student.Phone || student.phone || student.Mobile || '').trim();
                        if (pass !== String(actualPass) && (!actualContact || pass !== actualContact)) {
                            alert("Incorrect password! Printing cancelled.");
                            return;
                        }

                        const selectedFilter = document.getElementById('resultYearFilter')?.value || 'all';
                        let printResultsList = allStudentResults;
                        if (selectedFilter !== 'all') {
                            printResultsList = allStudentResults.filter(r => String(r.CurrentYear || r.Year || r.year || r.Class) === selectedFilter);
                        }

                        const words = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
                        const toDigitWords = (n, minDigits = 3) => {
                            const num = parseInt(n, 10);
                            if (isNaN(num)) return String(n || '').toUpperCase();
                            return String(Math.max(0, num)).padStart(minDigits, '0').split('').map(d => words[parseInt(d, 10)] || d).join('  ');
                        };
                        const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                        const bgText = 'ANWARIYYA ARABIC COLLEGE • OFFICIAL EXAMINATION RESULT SHEET • '.repeat(120);
                        const detailKeys = ['name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin', 'currentyear', 'appid', 'status', 'contact', 'email', 'address', 'photo', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno', 'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'];

                        const qrData = `ANWARIYYA ARABIC COLLEGE\nDOCUMENT: MEMORANDUM OF MARKS\nNAME: ${String(name).toUpperCase()}\nENROLL NO: ${enroll}\nCOURSE: ${course}\nSTATUS: VERIFIED`;

                        const pagesHtml = printResultsList.map((res, idx) => {
                            const rYear = res.CurrentYear || res.Year || res.year || res.Class || (idx + 1);
                            const rCourse = res.Course || course || '-';
                            const isResEdited = Boolean(res.isEdited || res.edited);
                            const editedSubs = Array.isArray(res.editedSubjects) ? res.editedSubjects : [];
                            let totalObtained = 0;
                            let totalMax = 0;
                            let yearPass = true;
                            let hasNumericMarks = false;
                            let rowsHtml = '';

                            for (const key in res) {
                                if (!detailKeys.includes(key.trim().toLowerCase())) {
                                    const markVal = res[key];
                                    const numMark = parseFloat(markVal);
                                    let isFail = false;
                                    const maxM = 100;
                                    if (!isNaN(numMark)) {
                                        hasNumericMarks = true;
                                        totalObtained += numMark;
                                        totalMax += maxM;
                                        if (numMark < 35) { isFail = true; yearPass = false; }
                                    } else if (String(markVal).toLowerCase() === 'fail' || String(markVal).toLowerCase() === 'f') {
                                        isFail = true; yearPass = false;
                                    }
                                    const isSubEdited = editedSubs.includes(key) || (isResEdited && editedSubs.length === 0);
                                    const figHtml = isFail
                                        ? `<span style="color:#c62828; font-weight:800;">${esc(markVal)} FAIL${isSubEdited ? ' *' : ''}</span>`
                                        : `<span style="font-weight:700;">${esc(markVal)}${isSubEdited ? ' *' : ''}</span>`;
                                    const wordStr = !isNaN(numMark) ? toDigitWords(numMark, 3) : esc(String(markVal).toUpperCase());
                                    const wordColor = isFail ? '#c62828' : '#111111';
                                    rowsHtml += `
                                        <tr>
                                            <td style="font-weight:700; text-transform:uppercase;">${esc(key)}</td>
                                            <td style="text-align:center; font-weight:600;">${maxM}</td>
                                            <td style="padding:7px 14px;">
                                                <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
                                                    <span style="min-width:75px;">${figHtml}</span>
                                                    <span style="font-weight:700; color:${wordColor}; letter-spacing:0.6px; flex:1;">${wordStr}</span>
                                                </div>
                                            </td>
                                        </tr>`;
                                }
                            }

                            const statusStr = yearPass ? 'PASS' : 'FAIL';
                            const overallText = yearPass ? 'PASSED' : 'FAILED (BELOW 35 MARKS)';
                            const statusColor = yearPass ? '#157347' : '#c62828';
                            const auditLine = (isResEdited || res.editedAt)
                                ? `AUDIT RECORD: isEdited: ${Boolean(res.isEdited)} | edited: ${Boolean(res.edited)} | editedAt: ${esc(res.editedAt || '-')}`
                                : '';

                            return `
    <div class="outer-frame" style="${idx > 0 ? 'page-break-before: always;' : ''}">
        <div class="inner-frame">
            <div class="micro-bg">${bgText}</div>
            <div class="content-layer">
                <div class="top-meta-row">
                    <div>
                        <div class="serial-wrap">
                            <span class="serial-label">Serial No.</span>
                            <div class="serial-box">${esc(enroll)}</div>
                        </div>
                        <div class="qr-box">
                            <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}" alt="QR">
                            <div class="qr-label">VERIFY QR</div>
                        </div>
                    </div>
                    <div class="center-crest">
                        <img src="../../../assets/images/image.png" alt="Crest"><br>
                        <div class="ml-pill">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                        <h1 class="college-title">ANWARIYYA ARABIC COLLEGE</h1>
                        <div class="college-ml-sub">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                        <div class="sheet-title">OFFICIAL EXAMINATION RESULT SHEET</div>
                        <div class="memo-title">MEMORANDUM OF MARKS</div>
                    </div>
                    <div class="right-serial">${esc(enroll)}</div>
                </div>

                <div class="cert-block">
                    <div>THIS IS TO CERTIFY THAT &nbsp; <span class="cert-val" style="font-size:12.5px;">${esc(String(name || '-').toUpperCase())}</span></div>
                    <div class="cert-grid">
                        <div>ENROLLMENT NO. : <span class="cert-val">${esc(enroll)}</span></div>
                        <div>CURRENT YEAR : <span class="cert-val">${esc(rYear)}</span></div>
                    </div>
                    <div class="cert-grid">
                        <div>COURSE : <span class="cert-val">${esc(String(rCourse).toUpperCase())}</span></div>
                        <div>STATUS : <span style="color:${statusColor}; font-weight:800;">${statusStr}</span></div>
                    </div>
                    <div class="cert-grid">
                        <div>OVERALL RESULT : <span style="color:${statusColor}; font-weight:800;">${overallText}</span></div>
                        <div>EDITED : <span class="cert-val">${isResEdited ? 'TRUE' : 'FALSE'}</span></div>
                    </div>
                    <div style="margin-top:4px;">THE MARKS AWARDED TO THE CANDIDATE IN DIFFERENT SUBJECTS ARE AS UNDER :</div>
                </div>

                <table class="strip-table">
                    <tr>
                        <td style="width:32%;"><span class="strip-lbl">ENROLL NO.</span><span class="strip-val">${esc(enroll)}</span></td>
                        <td style="width:30%;"><span class="strip-lbl">CURRENT YEAR</span><span class="strip-val">${esc(rYear)}</span></td>
                        <td style="width:38%;"><span class="strip-lbl">COURSE</span><span class="strip-val">${esc(String(rCourse).toUpperCase())}</span></td>
                    </tr>
                </table>

                <table class="marks-table">
                    <thead>
                        <tr>
                            <th style="width:45%;">SUBJECTS</th>
                            <th style="width:14%;">MAX.<br>MARKS</th>
                            <th style="width:41%;">MARKS AWARDED</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml || '<tr><td colspan="3" style="text-align:center; padding:16px;">No subject marks available.</td></tr>'}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3" class="marks-footnote">
                                <em>* Indicates modified/re-evaluated mark (<span style="font-family:\'Anek Malayalam\', sans-serif;">മാർക്ക് പുനർപരിശോധനയിലൂടെ പുതുക്കിയത്</span>).</em>
                                ${auditLine ? `<div style="font-style:normal; font-weight:700; margin-top:3px;">${auditLine}</div>` : ''}
                            </td>
                        </tr>
                    </tfoot>
                </table>

                <table class="total-table">
                    <tr>
                        <td style="width:38%;">GRAND TOTAL</td>
                        <td style="width:36%;">IN FIGURES : &nbsp; ${hasNumericMarks ? `${totalObtained} / ${totalMax}` : '-'}</td>
                        <td style="width:26%; text-align:right;">RESULT : <span style="color:${statusColor};">${statusStr}</span></td>
                    </tr>
                    <tr>
                        <td colspan="3" style="padding-top:2px;">IN WORDS : &nbsp; ${hasNumericMarks ? toDigitWords(totalObtained, 3) : '-'}</td>
                    </tr>
                </table>
            </div>

            <div class="footer-area">
                <div class="pass-info">
                    <div style="font-weight:800;">PASS MARKS</div>
                    <div style="display:flex; gap:60px;"><span>Subject Minimum</span><span>35 Marks</span></div>
                    <div style="display:flex; gap:98px;"><span>Status</span><span>${yearPass ? 'Pass' : 'Fail'}</span></div>
                </div>
                <div class="sig-row">
                    <div class="date-stamp">DATE &amp; STAMP : ________________________</div>
                    <div class="sig-box">PRINCIPAL /<br>COLLEGE SEAL</div>
                    <div class="sig-box">CONTROLLER OF<br>EXAMINATIONS</div>
                </div>
            </div>
        </div>
    </div>`;
                        }).join('\n');

                        const docHTML = `<!DOCTYPE html>
<html>
<head>
    <title>Official Examination Result Sheet - ${esc(enroll)}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@500;600;700;800&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 portrait; margin: 10mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', Arial, sans-serif; color: #111; background: #fff; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .outer-frame { border: 2.5px solid #6d2236; padding: 4px; position: relative; min-height: 274mm; display: flex; flex-direction: column; }
        .inner-frame { border: 1.2px solid #6d2236; padding: 14px 18px; position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
        .micro-bg { position: absolute; inset: 0; font-size: 9px; line-height: 1.75; color: #e2e8e2; font-weight: 700; letter-spacing: 0.6px; overflow: hidden; pointer-events: none; z-index: 0; word-break: break-all; user-select: none; }
        .content-layer { position: relative; z-index: 1; }
        .top-meta-row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px; }
        .serial-wrap { display: flex; align-items: center; gap: 6px; }
        .serial-label { font-size: 11px; font-weight: 700; color: #222; }
        .serial-box { border: 1.2px solid #6d2236; background: #fff; padding: 3px 16px; font-size: 13px; font-weight: 700; letter-spacing: 1px; }
        .qr-box { border: 1px solid #6d2236; background: #fff; padding: 3px; text-align: center; width: 62px; margin-top: 8px; }
        .qr-box img { width: 54px; height: 54px; display: block; margin: 0 auto; }
        .qr-label { font-size: 7.5px; font-weight: 800; color: #111; margin-top: 2px; }
        .center-crest { text-align: center; flex: 1; padding: 0 10px; }
        .center-crest img { width: 58px; height: 58px; border-radius: 50%; border: 1.5px solid #6d2236; object-fit: cover; background: #fff; }
        .ml-pill { display: inline-block; background: #6d2236; color: #fff; font-family: 'Anek Malayalam', sans-serif; font-size: 10.5px; font-weight: 700; padding: 2px 14px; border-radius: 3px; margin: 5px 0 4px; }
        .college-title { font-size: 21px; font-weight: 800; color: #6d2236; letter-spacing: 0.4px; margin: 2px 0; text-transform: uppercase; }
        .college-ml-sub { font-family: 'Anek Malayalam', sans-serif; font-size: 13.5px; font-weight: 800; color: #111; margin-bottom: 4px; }
        .sheet-title { font-size: 14px; font-weight: 800; color: #111; letter-spacing: 0.4px; margin: 2px 0; }
        .memo-title { font-size: 12.5px; font-weight: 800; color: #6d2236; letter-spacing: 0.5px; margin-top: 2px; }
        .right-serial { font-size: 12.5px; font-weight: 700; color: #111; min-width: 90px; text-align: right; }
        .cert-block { margin-top: 14px; font-size: 11px; font-weight: 700; line-height: 1.85; color: #222; }
        .cert-grid { display: flex; justify-content: space-between; gap: 16px; }
        .cert-val { font-weight: 800; color: #000; }
        .strip-table, .marks-table, .total-table { width: 100%; border-collapse: collapse; background: rgba(255,255,255,0.92); }
        .strip-table { margin-top: 8px; border: 1.5px solid #6d2236; }
        .strip-table td { border: 1px solid #6d2236; text-align: center; padding: 5px 8px; }
        .strip-lbl { font-size: 9.5px; font-weight: 700; color: #333; display: block; }
        .strip-val { font-size: 12.5px; font-weight: 800; color: #000; }
        .marks-table { margin-top: 6px; border: 1.5px solid #6d2236; }
        .marks-table th { border: 1px solid #6d2236; padding: 7px 10px; font-size: 11px; font-weight: 800; text-align: center; background: #fff; color: #111; }
        .marks-table td { border-left: 1px solid #6d2236; border-right: 1px solid #6d2236; padding: 7px 12px; font-size: 11.5px; }
        .marks-footnote { border-top: 1px solid #6d2236; padding: 8px 12px; font-size: 9.5px; color: #222; line-height: 1.5; }
        .total-table { margin-top: 6px; border: 1.5px solid #6d2236; }
        .total-table td { padding: 8px 12px; font-size: 11.5px; font-weight: 800; }
        .footer-area { position: relative; z-index: 1; margin-top: 18px; }
        .pass-info { font-size: 10px; color: #222; line-height: 1.6; margin-bottom: 10px; }
        .sig-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-top: 12px; }
        .date-stamp { font-size: 10.5px; font-weight: 700; color: #222; }
        .sig-box { text-align: center; min-width: 155px; border-top: 1px solid #111; padding-top: 4px; font-size: 10px; font-weight: 800; color: #111; }
    </style>
</head>
<body>
    ${pagesHtml}
</body>
</html>`;
                        const printWindow = window.open('', '_blank', 'height=650,width=900');
                        if (!printWindow) {
                            alert("Popup blocker prevented printing. Please allow popups and try again.");
                            return;
                        }
                        printWindow.document.write(docHTML);
                        printWindow.document.close();
                        printWindow.focus();
                        setTimeout(function () { printWindow.print(); }, 400);
                    });
                }

                // Bind Download Full Progress Card (PDF)
                const downloadProgressCardBtn = document.getElementById('downloadProgressCardBtn');
                if (downloadProgressCardBtn) {
                    if (!window.html2pdf) {
                        const script = document.createElement('script');
                        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
                        document.head.appendChild(script);
                    }

                    downloadProgressCardBtn.addEventListener('click', () => {
                        if (!window.html2pdf) {
                            alert("PDF engine is still loading. Please wait a few seconds and try again.");
                            return;
                        }

                        const pass = prompt("Please enter your password to confirm download:");
                        if (pass === null) return;
                        const actualPass = student.Password || student.password || '123456';
                        if (pass !== String(actualPass)) {
                            alert("Incorrect password! Download cancelled.");
                            return;
                        }

                        const originalBtnHtml = downloadProgressCardBtn.innerHTML;
                        downloadProgressCardBtn.innerHTML = '<i class="bi bi-arrow-repeat spin me-1"></i> Generating PDF...';
                        downloadProgressCardBtn.disabled = true;

                        const pdfContainer = document.createElement('div');
                        pdfContainer.style.width = '800px';
                        pdfContainer.style.padding = '30px';
                        pdfContainer.style.backgroundColor = '#fff';
                        pdfContainer.style.color = '#000';
                        pdfContainer.style.fontFamily = 'Arial, sans-serif';

                        const photoHTML = student.photo ? `<img src="${student.photo}" style="width: 100px; height: 120px; object-fit: cover; border: 1px solid #000; padding: 2px;" alt="Student Photo">` : '';

                        let htmlContent = `
                                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px double #222; padding-bottom: 15px; margin-bottom: 25px;">
                                    <div style="width: 120px; text-align: left;"><img src="../../../assets/images/image.png" alt="Logo" style="width: 100px; height: 100px; object-fit: contain; border-radius: 50%;"></div>
                                    <div style="flex-grow: 1; text-align: center;">
                                        <h2 style="margin: 0; font-size: 24px; font-weight: 900; text-transform: uppercase;">Anwariyya Arabic College</h2>
                                        <div style="margin: 2px 0; font-size: 14px; font-weight: bold; font-family: 'Anek Malayalam', sans-serif;">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                                        <h4 style="margin: 5px 0 0; font-size: 16px; color: #333; font-weight: bold; text-transform: uppercase;">Comprehensive Progress Card Transcript</h4>
                                    </div>
                                    <div style="width: 120px; text-align: right;">${photoHTML}</div>
                                </div>

                                <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 14px;">
                                    <tbody>
                                        <tr><th style="padding: 8px; border: 1px solid #ccc; background: #f0f0f0; width: 25%; text-align: left;">Student Name</th><td style="padding: 8px; border: 1px solid #ccc; font-weight: bold;">${name}</td></tr>
                                        <tr><th style="padding: 8px; border: 1px solid #ccc; background: #f0f0f0; text-align: left;">Enrollment No</th><td style="padding: 8px; border: 1px solid #ccc; font-weight: bold;">${enroll}</td></tr>
                                        <tr><th style="padding: 8px; border: 1px solid #ccc; background: #f0f0f0; text-align: left;">Course / Program</th><td style="padding: 8px; border: 1px solid #ccc;">${course}</td></tr>
                                        <tr><th style="padding: 8px; border: 1px solid #ccc; background: #f0f0f0; text-align: left;">Date of Birth</th><td style="padding: 8px; border: 1px solid #ccc;">${dob}</td></tr>
                                        <tr><th style="padding: 8px; border: 1px solid #ccc; background: #f0f0f0; text-align: left;">Overall Transcript Status</th><td style="padding: 8px; border: 1px solid #ccc; font-weight: bold; color: ${cumulativePass ? '#198754' : '#dc3545'};">${cumulativePass ? 'PASSED' : 'FAILED'}</td></tr>
                                    </tbody>
                                </table>
                            `;

                        allStudentResults.forEach((res, index) => {
                            if (index > 0) htmlContent += `<div class="html2pdf__page-break"></div>`;

                            const rYear = res.CurrentYear || res.Year || res.year || res.Class || (index + 1);
                            htmlContent += `<div style="background-color: #111; color: #fff; padding: 8px 12px; font-weight: bold; border: 1px solid #000; border-bottom: none; text-align: left; font-size: 15px; margin-top: 15px;">Academic Year / Class: ${rYear}</div>`;
                            htmlContent += `<table style="width: 100%; border-collapse: collapse; font-size: 14px;"><thead><tr><th style="padding: 8px; border: 1px solid #ccc; background: #f0f0f0; text-align: left; width: 50%;">Subject Name</th><th style="padding: 8px; border: 1px solid #ccc; background: #f0f0f0; text-align: left;">Marks / Grade Status</th></tr></thead><tbody>`;

                            let yearPass = true;
                            const detailKeys = ['name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin', 'currentyear', 'contact', 'email', 'status', 'address', 'photo', 'appid', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno', 'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'];
                            const isResEdited = Boolean(res.isEdited || res.edited || (res.editedSubjects && res.editedSubjects.length > 0));

                            for (const key in res) {
                                if (!detailKeys.includes(key.trim().toLowerCase())) {
                                    const markVal = res[key];
                                    const numMark = parseFloat(markVal);
                                    let isFail = false;
                                    if (!isNaN(numMark)) {
                                        if (numMark < 35) { isFail = true; yearPass = false; }
                                    } else if (String(markVal).toLowerCase() === 'fail' || String(markVal).toLowerCase() === 'f') {
                                        isFail = true; yearPass = false;
                                    }
                                    const isSubjectEdited = Boolean(res.editedSubjects && res.editedSubjects.includes(key));
                                    const editNotice = isSubjectEdited || isResEdited ? '<span style="font-size: 9px; font-weight: bold; color: #854d0e; background: #fef9c3; border: 1px solid #ca8a04; border-radius: 3px; padding: 1px 4px; margin-left: 5px;">(Edited)</span>' : '';
                                    htmlContent += `<tr><td style="padding: 8px; border: 1px solid #ccc; font-weight: 600;">${key}</td><td style="padding: 8px; border: 1px solid #ccc; ${isFail ? 'color: #dc3545; font-weight: bold;' : 'font-weight: bold;'}">${markVal} ${isFail ? ' (FAIL)' : ''} ${editNotice}</td></tr>`;
                                }
                            }
                            htmlContent += `</tbody></table>`;
                            htmlContent += `<div style="border: 1px solid #ccc; border-top: none; padding: 8px; text-align: right; font-weight: bold; background-color: ${yearPass ? '#f8f9fa' : '#f8d7da'}; color: ${yearPass ? '#198754' : '#dc3545'}; margin-bottom: 20px;">Status for Year ${rYear}: ${yearPass ? 'PASSED' : 'FAILED'}</div>`;
                        });

                        htmlContent += `<div style="margin-top: 50px; display: flex; justify-content: space-between; padding: 0 30px;"><div style="border-top: 1.5px solid #000; width: 180px; text-align: center; padding-top: 5px; font-weight: bold; font-size: 13px;">Date & Stamp</div><div style="border-top: 1.5px solid #000; width: 180px; text-align: center; padding-top: 5px; font-weight: bold; font-size: 13px;">Principal Signature</div></div>`;

                        pdfContainer.innerHTML = htmlContent;

                        const hiddenWrapper = document.createElement('div');
                        hiddenWrapper.style.overflow = 'hidden';
                        hiddenWrapper.style.height = '0';
                        hiddenWrapper.appendChild(pdfContainer);
                        document.body.appendChild(hiddenWrapper);

                        const opt = {
                            margin: 0.5,
                            filename: `Anwariyya_Full_Progress_Card_${enroll}.pdf`,
                            image: { type: 'jpeg', quality: 0.98 },
                            html2canvas: { scale: 2, useCORS: true },
                            jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
                        };

                        html2pdf().set(opt).from(pdfContainer).save().then(() => {
                            document.body.removeChild(hiddenWrapper);
                            downloadProgressCardBtn.innerHTML = originalBtnHtml;
                            downloadProgressCardBtn.disabled = false;
                        });
                    });
                }
            }

            // Initial render with 'all' academic years
            renderStudentProgressCardUI('all');
        } else {
            resultsContainer.innerHTML = `<div class="alert alert-warning text-center mt-3"><i class="bi bi-exclamation-triangle me-2"></i>No result records found for your enrollment number yet.</div>`;
        }
    }

    // Handle Change Password
    const updatePasswordBtn = document.getElementById('updatePasswordBtn');
    if (updatePasswordBtn) {
        updatePasswordBtn.addEventListener('click', async () => {
            const currentPass = document.getElementById('currentPassword').value.trim();
            const newPass = document.getElementById('newPassword').value.trim();
            const confirmPass = document.getElementById('confirmNewPassword').value.trim();
            const msgDiv = document.getElementById('passwordMessage');

            if (!currentPass || !newPass || !confirmPass) {
                msgDiv.className = 'alert alert-danger mb-3'; msgDiv.innerText = 'Please fill out all fields.'; msgDiv.style.display = 'block';
                return;
            }

            const actualCurrentPass = student.Password || student.password || '123456';
            if (currentPass !== String(actualCurrentPass)) {
                msgDiv.className = 'alert alert-danger mb-3'; msgDiv.innerText = 'Incorrect current password.'; msgDiv.style.display = 'block';
                return;
            }

            if (newPass !== confirmPass) {
                msgDiv.className = 'alert alert-danger mb-3';
                msgDiv.innerText = 'New passwords do not match.';
                msgDiv.style.display = 'block';
                return;
            }

            // Update password on server
            const studentData = { ...student, Password: newPass };
            const apiResponse = await fetch(getApiUrl('/api/admin/student'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentData, originalEnroll: activeEnroll })
            });
            const result = await apiResponse.json();

            if (result.success) {
                student.Password = newPass; // Update local session object
                msgDiv.className = 'alert alert-success mb-3'; msgDiv.innerText = 'Password updated successfully!'; msgDiv.style.display = 'block';
                setTimeout(() => {
                    const modalInstance = bootstrap.Modal.getInstance(document.getElementById('changePasswordModal'));
                    if (modalInstance) modalInstance.hide();
                    document.getElementById('currentPassword').value = '';
                    document.getElementById('newPassword').value = '';
                    document.getElementById('confirmNewPassword').value = '';
                    msgDiv.style.display = 'none';
                }, 1500);
            } else {
                msgDiv.className = 'alert alert-danger mb-3'; msgDiv.innerText = result.message || 'Failed to update password.'; msgDiv.style.display = 'block';
            }
        });
    }

    // --- Password Strength Indicator ---
    const newPasswordInputForStrength = document.getElementById('newPassword');
    if (newPasswordInputForStrength) {
        let strengthIndicatorDiv = document.getElementById('password-strength-indicator');
        if (!strengthIndicatorDiv) {
            strengthIndicatorDiv = document.createElement('div');
            strengthIndicatorDiv.id = 'password-strength-indicator';
            strengthIndicatorDiv.className = 'mt-2';
            strengthIndicatorDiv.innerHTML = `
                    <div class="progress" style="height: 5px;">
                        <div id="password-strength-bar" class="progress-bar" role="progressbar" style="width: 0%;" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                    <small id="password-strength-text" class="form-text text-muted"></small>
                `;
            newPasswordInputForStrength.parentNode.insertBefore(strengthIndicatorDiv, newPasswordInputForStrength.nextSibling);
        }

        const strengthBar = document.getElementById('password-strength-bar');
        const strengthText = document.getElementById('password-strength-text');

        const checkPasswordStrength = (password) => {
            let score = 0;
            if (!password) {
                return 0;
            }
            // Award points for different criteria
            if (password.length >= 8) score++;
            if (password.match(/[a-z]/)) score++;
            if (password.match(/[A-Z]/)) score++;
            if (password.match(/[0-9]/)) score++;
            if (password.match(/[^a-zA-Z0-9]/)) score++;

            return score;
        };

        newPasswordInputForStrength.addEventListener('input', () => {
            const password = newPasswordInputForStrength.value;
            const score = checkPasswordStrength(password);
            const strengthLevels = {
                0: { text: '', width: '0%', color: '' },
                1: { text: 'Weak', width: '20%', color: 'bg-danger' },
                2: { text: 'Weak', width: '40%', color: 'bg-danger' },
                3: { text: 'Medium', width: '60%', color: 'bg-warning' },
                4: { text: 'Good', width: '80%', color: 'bg-info' },
                5: { text: 'Strong', width: '100%', color: 'bg-success' }
            };

            const { text, width, color } = strengthLevels[score];

            strengthBar.style.width = width;
            strengthBar.className = `progress-bar ${color}`;
            strengthText.innerText = text;
            strengthText.className = `form-text text-${color.replace('bg-', '')}`;
        });
    }

    // --- Real-time Password Confirmation Matching ---
    const newPassInput = document.getElementById('newPassword');
    const confirmPassInput = document.getElementById('confirmNewPassword');

    if (newPassInput && confirmPassInput) {
        let visualMatchDiv = document.getElementById('password-visual-match');
        if (!visualMatchDiv) {
            visualMatchDiv = document.createElement('div');
            visualMatchDiv.id = 'password-visual-match';
            visualMatchDiv.className = 'mt-2 p-2 rounded';
            visualMatchDiv.style.cssText = 'font-family: monospace; font-size: 1.1rem; letter-spacing: 2px; background-color: #f8f9fa; border: 1px solid #dee2e6; min-height: 38px;';
            confirmPassInput.parentNode.insertBefore(visualMatchDiv, confirmPassInput.nextSibling);
        }

        const handlePasswordMatch = () => {
            const newPass = newPassInput.value;
            const confirmPass = confirmPassInput.value;
            let visualHTML = '';

            for (let i = 0; i < confirmPass.length; i++) {
                if (i < newPass.length && newPass[i] === confirmPass[i]) {
                    visualHTML += `<span class="text-success">${confirmPass[i]}</span>`;
                } else {
                    visualHTML += `<span class="text-danger">${confirmPass[i]}</span>`;
                }
            }

            visualMatchDiv.innerHTML = visualHTML;

            if (confirmPass.length > 0 && newPass === confirmPass) {
                confirmPassInput.classList.remove('is-invalid');
                confirmPassInput.classList.add('is-valid');
            } else if (confirmPass.length > 0) {
                confirmPassInput.classList.remove('is-valid');
                confirmPassInput.classList.add('is-invalid');
            } else {
                confirmPassInput.classList.remove('is-valid', 'is-invalid');
            }
        };

        confirmPassInput.addEventListener('input', handlePasswordMatch);
        newPassInput.addEventListener('input', handlePasswordMatch);
    }


    // --- Helper: Compress Image to max 800x800px High-Quality JPEG ---
    function compressImageForUpload(file, maxWidth = 800, maxHeight = 800, quality = 0.85) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    let width = img.width;
                    let height = img.height;
                    if (width > height) {
                        if (width > maxWidth) {
                            height = Math.round((height * maxWidth) / width);
                            width = maxWidth;
                        }
                    } else {
                        if (height > maxHeight) {
                            width = Math.round((width * maxHeight) / height);
                            height = maxHeight;
                        }
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
                img.onerror = reject;
                img.src = e.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // --- Handle Photo Upload & Remove ---
    const photoFileInput = document.getElementById('photoFileInput');
    const removePhotoBtn = document.getElementById('removePhotoBtn');

    if (photoFileInput) {
        if (removePhotoBtn && student.photo) removePhotoBtn.style.display = 'block';

        photoFileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const msgDiv = document.getElementById('photoUploadMessage');
            const previewImg = document.getElementById('photoPreview');

            try {
                if (msgDiv) {
                    msgDiv.className = 'alert alert-info mb-3';
                    msgDiv.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Optimizing and uploading photo...';
                    msgDiv.style.display = 'block';
                }

                // Compress to lightweight high-quality format
                const photoData = await compressImageForUpload(file, 800, 800, 0.85);

                if (previewImg) {
                    previewImg.src = photoData;
                    previewImg.style.display = 'block';
                }

                const studentData = {
                    ...student,
                    EnrollNo: student.EnrollNo || getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || activeEnroll,
                    photo: photoData
                };

                const apiResponse = await fetch(getApiUrl('/api/admin/student'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ studentData, originalEnroll: activeEnroll })
                });
                const result = await apiResponse.json();

                if (result.success) {
                    student.photo = photoData;
                    try {
                        sessionStorage.setItem('active_student_data', JSON.stringify(student));
                        if (data && Array.isArray(data.students)) {
                            const sIdx = data.students.findIndex(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo'])).toLowerCase() === activeEnroll.toLowerCase());
                            if (sIdx > -1) {
                                data.students[sIdx].photo = photoData;
                                sessionStorage.setItem('anwariyya_student_portal_data_cache', JSON.stringify(data));
                            }
                        }
                    } catch (se) { }

                    if (studentAvatarImg) { studentAvatarImg.src = photoData; studentAvatarImg.style.display = 'block'; }
                    if (avatarInitialsDiv) { avatarInitialsDiv.classList.remove('d-flex'); avatarInitialsDiv.classList.add('d-none'); }

                    // Also update ID Card preview immediately if present
                    const idCardImg = document.getElementById('idCardPhotoImg');
                    if (idCardImg) {
                        idCardImg.src = photoData;
                        idCardImg.style.display = 'block';
                    }
                    const idCardNoPhoto = document.getElementById('idCardNoPhoto');
                    if (idCardNoPhoto) idCardNoPhoto.style.display = 'none';

                    if (msgDiv) {
                        msgDiv.className = 'alert alert-success mb-3';
                        msgDiv.innerText = 'Photo updated successfully! / ഫോട്ടോ വിജയകരമായി സേവ് ചെയ്തു.';
                        msgDiv.style.display = 'block';
                    }

                    setTimeout(() => {
                        const modalInstance = bootstrap.Modal.getInstance(document.getElementById('uploadPhotoModal'));
                        if (modalInstance) modalInstance.hide();
                        if (msgDiv) msgDiv.style.display = 'none';
                        if (previewImg) previewImg.style.display = 'none';
                        if (removePhotoBtn) removePhotoBtn.style.display = 'block';
                        photoFileInput.value = '';
                    }, 1200);
                } else {
                    if (msgDiv) {
                        msgDiv.className = 'alert alert-danger mb-3';
                        msgDiv.innerText = result.message || 'Failed to update photo.';
                        msgDiv.style.display = 'block';
                    }
                }
            } catch (uploadErr) {
                console.error('Photo upload error:', uploadErr);
                if (msgDiv) {
                    msgDiv.className = 'alert alert-danger mb-3';
                    msgDiv.innerText = 'Error processing image: ' + uploadErr.message;
                    msgDiv.style.display = 'block';
                }
            }
        });
    }

    if (removePhotoBtn) {
        removePhotoBtn.addEventListener('click', async () => {
            const studentData = {
                ...student,
                EnrollNo: student.EnrollNo || getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || activeEnroll,
                photo: ""
            };
            const apiResponse = await fetch(getApiUrl('/api/admin/student'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentData, originalEnroll: activeEnroll })
            });
            const result = await apiResponse.json();

            if (result.success) {
                delete student.photo;
                student.photo = '';
                try {
                    sessionStorage.setItem('active_student_data', JSON.stringify(student));
                    if (data && Array.isArray(data.students)) {
                        const sIdx = data.students.findIndex(s => String(getStudentProp(s, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo'])).toLowerCase() === activeEnroll.toLowerCase());
                        if (sIdx > -1) {
                            delete data.students[sIdx].photo;
                            sessionStorage.setItem('anwariyya_student_portal_data_cache', JSON.stringify(data));
                        }
                    }
                } catch (se) { }

                if (studentAvatarImg) { studentAvatarImg.src = ''; studentAvatarImg.style.display = 'none'; }
                if (avatarInitialsDiv) { avatarInitialsDiv.classList.remove('d-none'); avatarInitialsDiv.classList.add('d-flex'); }

                const idCardImg = document.getElementById('idCardPhotoImg');
                if (idCardImg) idCardImg.style.display = 'none';
                const idCardNoPhoto = document.getElementById('idCardNoPhoto');
                if (idCardNoPhoto) idCardNoPhoto.style.display = 'flex';

                const modalInstance = bootstrap.Modal.getInstance(document.getElementById('uploadPhotoModal'));
                if (modalInstance) modalInstance.hide();
                removePhotoBtn.style.display = 'none';
                if (typeof window.showSnackbar === 'function') window.showSnackbar("Photo removed successfully.");
            }
        });
    }

    // --- Dynamic Footer Fetching (From Internet) ---
    const footerElement = document.querySelector('footer');
    if (footerElement) {
        // Paste the same 'Raw' URL you used in the main script.js here
        const footerApiUrl = 'https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_REPO/main/footer.json';

        const defaultFooterData = {
            collegeName: 'Anwariyya Arabic College',
            location: 'Pottachira, Nellaya, Palakkad, Kerala',
            phone: '',
            email: 'info@anwariyya.in',
            copyright: 'All Rights Reserved.'
        };

        const renderFooter = (data) => {
            footerElement.innerHTML = `
                    <div class="container text-center py-3">
                        <p class="mb-1 fw-bold text-dark">${data.collegeName}</p>
                        <p class="mb-1 small text-muted">
                            <i class="bi bi-geo-alt-fill me-1"></i> ${data.location}
                            ${data.phone ? ` | <i class="bi bi-telephone-fill me-1"></i> ${data.phone}` : ''}
                        </p>
                        <p class="mb-0 small text-muted">&copy; ${new Date().getFullYear()} ${data.collegeName}. ${data.copyright}</p>
                    </div>
                `;
        };

        fetch(footerApiUrl)
            .then(response => response.ok ? response.json() : defaultFooterData)
            .then(data => renderFooter(data))
            .catch(error => renderFooter(defaultFooterData));
    }
});

// --- Student ID Card Helper Functions & Barcode Generator ---
const CODE39_WIDTHS = {
    '0': [1, 1, 1, 3, 3, 1, 3, 1, 1],
    '1': [3, 1, 1, 3, 1, 1, 1, 1, 3],
    '2': [1, 1, 3, 3, 1, 1, 1, 1, 3],
    '3': [3, 1, 3, 3, 1, 1, 1, 1, 1],
    '4': [1, 1, 1, 3, 3, 1, 1, 1, 3],
    '5': [3, 1, 1, 3, 3, 1, 1, 1, 1],
    '6': [1, 1, 3, 3, 3, 1, 1, 1, 1],
    '7': [1, 1, 1, 3, 1, 1, 3, 1, 3],
    '8': [3, 1, 1, 3, 1, 1, 3, 1, 1],
    '9': [1, 1, 3, 3, 1, 1, 3, 1, 1],
    'A': [3, 1, 1, 1, 1, 3, 1, 1, 3],
    'B': [1, 1, 3, 1, 1, 3, 1, 1, 3],
    'C': [3, 1, 3, 1, 1, 3, 1, 1, 1],
    'D': [1, 1, 1, 1, 3, 3, 1, 1, 3],
    'E': [3, 1, 1, 1, 3, 3, 1, 1, 1],
    'F': [1, 1, 3, 1, 3, 3, 1, 1, 1],
    'G': [1, 1, 1, 1, 1, 3, 3, 1, 3],
    'H': [3, 1, 1, 1, 1, 3, 3, 1, 1],
    'I': [1, 1, 3, 1, 1, 3, 3, 1, 1],
    'J': [1, 1, 1, 1, 3, 3, 3, 1, 1],
    'K': [3, 1, 1, 1, 1, 1, 1, 3, 3],
    'L': [1, 1, 3, 1, 1, 1, 1, 3, 3],
    'M': [3, 1, 3, 1, 1, 1, 1, 3, 1],
    'N': [1, 1, 1, 1, 3, 1, 1, 3, 3],
    'O': [3, 1, 1, 1, 3, 1, 1, 3, 1],
    'P': [1, 1, 3, 1, 3, 1, 1, 3, 1],
    'Q': [1, 1, 1, 1, 1, 1, 3, 3, 3],
    'R': [3, 1, 1, 1, 1, 1, 3, 3, 1],
    'S': [1, 1, 3, 1, 1, 1, 3, 3, 1],
    'T': [1, 1, 1, 1, 3, 1, 3, 3, 1],
    'U': [3, 3, 1, 1, 1, 1, 1, 1, 3],
    'V': [1, 3, 3, 1, 1, 1, 1, 1, 3],
    'W': [3, 3, 3, 1, 1, 1, 1, 1, 1],
    'X': [1, 3, 1, 1, 3, 1, 1, 1, 3],
    'Y': [3, 3, 1, 1, 3, 1, 1, 1, 1],
    'Z': [1, 3, 3, 1, 3, 1, 1, 1, 1],
    '-': [1, 3, 1, 1, 1, 1, 3, 1, 3],
    '.': [3, 3, 1, 1, 1, 1, 3, 1, 1],
    ' ': [1, 3, 3, 1, 1, 1, 3, 1, 1],
    '*': [1, 3, 1, 1, 3, 1, 3, 1, 1]
};

function generateStudentBarcodeSVG(enrollNo, barColor = "#0b2b5a", height = 28) {
    const raw = String(enrollNo || '20260001').trim().toUpperCase().replace(/[^0-9A-Z\-\.]/g, '');
    const codeStr = '*' + (raw || '20260001') + '*';

    let rects = '';
    let xPos = 10;

    for (let i = 0; i < codeStr.length; i++) {
        const char = codeStr[i];
        const widths = CODE39_WIDTHS[char] || CODE39_WIDTHS['0'];

        for (let j = 0; j < 9; j++) {
            const w = widths[j] * 1.5;
            const isBar = (j % 2 === 0);

            if (isBar) {
                rects += `<rect x="${xPos.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${height}" fill="${barColor}" />`;
            }
            xPos += w;
        }
        xPos += 1.5;
    }

    xPos += 10;
    const totalWidth = Math.ceil(xPos);

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${height}" preserveAspectRatio="none" style="width: 84%; height: ${height}px; display: block; margin: 0 auto;" aria-label="Barcode for ${raw}">${rects}</svg>`;
}

function generateStudentIdCardHTML(student) {
    const name = (student.Name || student.StudentName || 'Student Name').toUpperCase();
    const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '20260001';
    const course = (getStudentProp(student, ['Course', 'course', 'Class', 'class']) || 'Shareeath').toUpperCase();
    const currentYear = parseInt(student.CurrentYear) || 1;
    const classDetails = getCollegeClassDetails(student.CurrentYear, course, student.MuthawalTrack);
    const progText = `${course}: ${classDetails.shortName.toUpperCase()} (${classDetails.collegeYear} OF ${classDetails.maxYear})`;

    const contact = student.Contact || student.Phone || student.Mobile || 'Not Provided';
    const dob = student.DOB || student.dob || student['Date of Birth'] || 'Not Provided';
    const rawFather = String(student.FatherName || student.fatherName || student["Father's Name"] || student.father || student.Father || student.Guardian || 'Not Provided').trim().toUpperCase();

    const rawAddress = String(student.Address || student.houseName || student.place || 'Not Provided').trim().toUpperCase();
    const pinCode = student.pin || student.PinCode || student.pincode || student.Pin || '679512';
    const bloodGroup = student.BloodGroup || student.bloodGroup || student['Blood Group'] || 'O+';

    const logoSrc = (window.location.protocol.startsWith('http'))
        ? `${window.location.origin}/assets/images/image.png`
        : '../../../assets/images/image.png';
    const photoSrc = student.photo || logoSrc;

    let zoomVal = parseFloat(student.photoZoom || student.photo_zoom || 1);
    if (zoomVal > 10) zoomVal = zoomVal / 100;
    if (isNaN(zoomVal) || zoomVal < 0.5) zoomVal = 1;

    let posY = (student.photoPosY !== undefined && student.photoPosY !== null && student.photoPosY !== '') ? parseFloat(student.photoPosY) : 50;
    if (isNaN(posY)) posY = 50;

    let posX = (student.photoPosX !== undefined && student.photoPosX !== null && student.photoPosX !== '') ? parseFloat(student.photoPosX) : 50;
    if (isNaN(posX)) posX = 50;

    const qrData = `ANWARIYYA ARABIC COLLEGE\nDOCUMENT: STUDENT ID CARD\nNAME: ${name}\nENROLL NO: ${enroll}\nCOURSE: ${course} (YEAR ${currentYear})\nSTATUS: VERIFIED`;
    const qrURL = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;

    const barcodeSVG = generateStudentBarcodeSVG(enroll, "#000000", 22);
    const sigFirstName = (name.split(' ')[0] || 'Student').toLowerCase();

    // Security pattern background SVG (faint repeating 'ANWARIYYA' watermark)
    const securityPattern = `background-image: radial-gradient(circle at 50% 50%, rgba(255,255,255,0.92), rgba(255,255,255,0.95)), url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='36' viewBox='0 0 160 36'><text x='6' y='20' fill='%230b2b5a' fill-opacity='0.045' font-family='sans-serif' font-size='9.5' font-weight='800' letter-spacing='0.5'>ANWARIYYA</text><text x='86' y='20' fill='%230b2b5a' fill-opacity='0.045' font-family='sans-serif' font-size='9.5' font-weight='800' letter-spacing='0.5'>ANWARIYYA</text></svg>");`;

    return `
    <div class="id-card-wrapper" style="display: flex; flex-wrap: wrap; gap: 24px; justify-content: center; align-items: center; font-family: 'Plus Jakarta Sans', sans-serif;">
        <style>
            .id-card-front, .id-card-back {
                background-color: #ffffff !important;
                background-image: radial-gradient(circle at 50% 50%, rgba(255,255,255,0.92), rgba(255,255,255,0.95)), url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='36' viewBox='0 0 160 36'><text x='6' y='20' fill='%230b2b5a' fill-opacity='0.045' font-family='sans-serif' font-size='9.5' font-weight='800' letter-spacing='0.5'>ANWARIYYA</text><text x='86' y='20' fill='%230b2b5a' fill-opacity='0.045' font-family='sans-serif' font-size='9.5' font-weight='800' letter-spacing='0.5'>ANWARIYYA</text></svg>") !important;
            }
        </style>
        
        <!-- FRONT CARD (Official University Format matching reference) -->
        <div class="id-card-front" style="width: 550px; height: 350px; border-radius: 12px; position: relative; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.12); border: 1.5px solid #111; padding: 10px 14px 8px 14px; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box;">
            
            <!-- Central Faint Watermark Crest -->
            <img src="${logoSrc}" style="position: absolute; top: 48%; left: 45%; transform: translate(-50%, -50%); width: 170px; opacity: 0.055; filter: grayscale(100%); pointer-events: none; z-index: 0;" alt="watermark">

            <!-- Card Top Header -->
            <div style="display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 1;">
                
                <!-- Logo -->
                <div style="width: 52px; text-align: left; flex-shrink: 0;">
                    <img src="${logoSrc}" style="width: 48px; height: 48px; object-fit: cover; border-radius: 50%; border: 1.5px solid #000; display: block;" alt="Logo">
                </div>

                <!-- Center Text: Bilingual Header -->
                <div style="text-align: center; flex-grow: 1; padding: 0 8px;">
                    <div style="font-family: 'Anek Malayalam', sans-serif; font-size: 13px; font-weight: 800; color: #000; line-height: 1.2;">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                    <div style="font-family: 'Anek Malayalam', sans-serif; font-size: 9.5px; font-weight: 700; color: #222; margin-top: 1px;">പൊട്ടച്ചിറ, നെല്ലായ, പാലക്കാട് - 679512</div>
                    <div style="font-size: 13px; font-weight: 800; color: #000; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 2px; line-height: 1.1;">Anwariyya Arabic College</div>
                    <div style="font-size: 9px; font-weight: 600; color: #222;">Pottachira, Palakkad, Kerala - 679512</div>
                </div>

                <!-- Right: Stamp + QR Code -->
                <div style="display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
                    <!-- Circular Verified Stamp -->
                    <svg viewBox="0 0 80 80" style="width: 40px; height: 40px; opacity: 0.85;">
                        <circle cx="40" cy="40" r="38" fill="none" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="3,1" />
                        <circle cx="40" cy="40" r="34" fill="none" stroke="#1d4ed8" stroke-width="1" />
                        <path id="stampCurvePortal" d="M 12 40 A 28 28 0 0 1 68 40" fill="none" />
                        <path id="stampCurveBottomPortal" d="M 68 40 A 28 28 0 0 1 12 40" fill="none" />
                        <text font-size="6.5" font-weight="bold" fill="#1d4ed8" letter-spacing="0.5">
                            <textPath href="#stampCurvePortal" startOffset="50%" text-anchor="middle">ANWARIYYA ARABIC</textPath>
                        </text>
                        <text font-size="6.5" font-weight="bold" fill="#1d4ed8" letter-spacing="0.5">
                            <textPath href="#stampCurveBottomPortal" startOffset="50%" text-anchor="middle">★ VERIFIED ★</textPath>
                        </text>
                        <circle cx="40" cy="40" r="15" fill="none" stroke="#1d4ed8" stroke-width="0.8" />
                        <text x="40" y="42" font-size="7.5" font-weight="900" fill="#1d4ed8" text-anchor="middle">OFFICIAL</text>
                    </svg>

                    <!-- QR Code -->
                    <div style="border: 1px solid #000; padding: 2px; background: #fff; border-radius: 3px;">
                        <img src="${qrURL}" style="width: 52px; height: 52px; display: block;" alt="QR Code">
                    </div>
                </div>
            </div>

            <!-- Card Subtitle -->
            <div style="text-align: center; font-size: 11px; font-weight: 800; color: #000; text-transform: uppercase; letter-spacing: 0.8px; margin: 3px 0 2px 0; position: relative; z-index: 1;">
                ANWARIYYA - Student Identity Card
            </div>

            <!-- Middle Section: Student Data (Left) & Photo/Signature (Right) -->
            <div style="display: flex; gap: 12px; align-items: flex-start; position: relative; z-index: 1; flex: 1;">
                
                <!-- Left: Tabular Key-Value Grid -->
                <div style="flex: 1; min-width: 0;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <tbody>
                            <tr>
                                <td style="width: 135px; font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Enrolment Number :</td>
                                <td style="font-size: 10.5px; font-weight: 900; color: #000; padding: 2px 0; vertical-align: top; letter-spacing: 0.5px;">${enroll}</td>
                            </tr>
                            <tr>
                                <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Name of the Programme :</td>
                                <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top; text-transform: uppercase;">${progText}</td>
                            </tr>
                            <tr>
                                <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Name :</td>
                                <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top; text-transform: uppercase;">${name}</td>
                            </tr>
                            <tr>
                                <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Father's Name :</td>
                                <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top; text-transform: uppercase;">${rawFather}</td>
                            </tr>
                            <tr>
                                <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Date of Birth :</td>
                                <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top;">${dob} &nbsp;&nbsp;&nbsp;&nbsp; <span style="font-weight: 700; font-size: 10px;">Blood Group :</span> <span style="color: #b91c1c; font-weight: 900;">${bloodGroup}</span></td>
                            </tr>
                            <tr>
                                <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Address :</td>
                                <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; text-transform: uppercase; line-height: 1.25; word-break: break-word;">${rawAddress}</td>
                            </tr>
                            <tr>
                                <td style="font-size: 10px; font-weight: 700; color: #000; padding: 2px 0; vertical-align: top; white-space: nowrap;">Contact Number :</td>
                                <td style="font-size: 10.5px; font-weight: 800; color: #000; padding: 2px 0; vertical-align: top;">${contact}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Right: Photo, Enrolment Number, Signature -->
                <div style="width: 110px; flex-shrink: 0; text-align: center; display: flex; flex-direction: column; align-items: center;">
                    <!-- Photo Box -->
                    <div class="student-id-photo-container" style="width: 92px; height: 110px; border: 1.5px solid #000; background: #f8f9fa; overflow: hidden; box-sizing: border-box; position: relative; user-select: none;">
                        <img class="student-id-photo-img" src="${photoSrc}" style="width: 100%; height: 100%; object-fit: cover; object-position: ${posX}% ${posY}%; transform: scale(${zoomVal}); transform-origin: ${posX}% ${posY}%; display: block; pointer-events: none;" alt="Student Photo">
                    </div>

                    <!-- Enrolment Number Printed Across/Below Photo -->
                    <div style="font-size: 12.5px; font-weight: 900; color: #000; letter-spacing: 0.8px; margin: 2px 0 1px 0; line-height: 1.1;">
                        ${enroll}
                    </div>

                    <!-- Student Signature Box -->
                    <div style="border: 1px solid #000; width: 92px; height: 24px; display: flex; align-items: center; justify-content: center; background: #fff; box-sizing: border-box;">
                        <span style="font-family: 'Brush Script MT', 'Great Vibes', 'Segoe Script', cursive; font-size: 14px; color: #111; font-style: italic;">${sigFirstName}</span>
                    </div>
                </div>
            </div>

            <!-- Bottom: Instructions & Registrar Signature -->
            <div style="margin-top: 4px; border-top: 1px solid #000; padding-top: 3px; display: flex; justify-content: space-between; align-items: flex-end; position: relative; z-index: 1;">
                
                <!-- Left: Numbered Instructions -->
                <div style="width: 74%;">
                    <div style="font-size: 7px; font-weight: 800; color: #000; text-transform: uppercase; margin-bottom: 1px;">Instructions :</div>
                    <ol style="margin: 0 0 0 10px; padding: 0; font-size: 6.5px; line-height: 1.25; color: #111; font-weight: 500;">
                        <li>This card should be produced on demand at the College, Examination Center or any other Establishment of Anwariyya to use its facilities.</li>
                        <li>The facilities would be available only relating to the Programme/course for which the student is registered.</li>
                        <li>This ID Card is generated online. Students are advised to take a color print of this ID Card and get it laminated.</li>
                        <li>The student details can be cross checked with the QR Code at anwariyya.in</li>
                    </ol>
                </div>

                <!-- Right: Registrar / Principal Signatory -->
                <div style="width: 25%; text-align: center;">
                    <svg viewBox="0 0 100 24" style="width: 60px; height: 16px; display: block; margin: 0 auto;">
                        <path d="M 6,17 Q 20,4 34,13 T 58,7 Q 72,18 90,9 M 18,19 L 80,19" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" />
                    </svg>
                    <div style="font-size: 6.8px; font-weight: 800; color: #000; line-height: 1.1; text-transform: uppercase;">Registrar / Principal</div>
                    <div style="font-size: 5.8px; color: #333; text-transform: uppercase; letter-spacing: 0.2px;">Student Registration Division</div>
                </div>
            </div>

        </div>

    </div>
    `;
}

function initStudentPortalPhotoAdjuster(student) {
    const toggleBtn = document.getElementById('adjustMyIdCardPhotoBtn');
    const panel = document.getElementById('studentIdcAdjustCollapse');
    const zoomRange = document.getElementById('spPhotoZoom');
    const posYRange = document.getElementById('spPhotoPosY');
    const posXRange = document.getElementById('spPhotoPosX');
    const zoomBadge = document.getElementById('spZoomBadge');
    const posYBadge = document.getElementById('spPosYBadge');
    const posXBadge = document.getElementById('spPosXBadge');
    const resetBtn = document.getElementById('spResetBtn');
    const saveBtn = document.getElementById('spSavePhotoAdjustBtn');

    if (!panel || !zoomRange) return;

    if (toggleBtn) {
        toggleBtn.onclick = () => {
            if (panel.style.display === 'none' || !panel.style.display) {
                panel.style.display = 'block';
                toggleBtn.classList.remove('btn-outline-warning');
                toggleBtn.classList.add('btn-warning');
            } else {
                panel.style.display = 'none';
                toggleBtn.classList.remove('btn-warning');
                toggleBtn.classList.add('btn-outline-warning');
            }
        };
    }

    let curZoom = parseFloat(student.photoZoom || 1);
    if (curZoom <= 10) curZoom = Math.round(curZoom * 100);
    let curPosY = (student.photoPosY !== undefined && student.photoPosY !== null && student.photoPosY !== '') ? parseInt(student.photoPosY) : 50;
    let curPosX = (student.photoPosX !== undefined && student.photoPosX !== null && student.photoPosX !== '') ? parseInt(student.photoPosX) : 50;

    zoomRange.value = curZoom;
    posYRange.value = curPosY;
    posXRange.value = curPosX;

    const updateUI = () => {
        if (zoomBadge) zoomBadge.textContent = `${zoomRange.value}%`;
        if (posYBadge) posYBadge.textContent = `${posYRange.value}%`;
        if (posXBadge) posXBadge.textContent = `${posXRange.value}%`;

        const img = document.querySelector('#idCardTabContent .student-id-photo-img');
        if (img) {
            const zVal = (parseFloat(zoomRange.value) / 100).toFixed(2);
            const yVal = posYRange.value;
            const xVal = posXRange.value;
            img.style.objectPosition = `${xVal}% ${yVal}%`;
            img.style.transform = `scale(${zVal})`;
            img.style.transformOrigin = `${xVal}% ${yVal}%`;
        }
    };
    updateUI();

    zoomRange.oninput = updateUI;
    posYRange.oninput = updateUI;
    posXRange.oninput = updateUI;

    if (resetBtn) {
        resetBtn.onclick = () => {
            zoomRange.value = 100;
            posYRange.value = 50;
            posXRange.value = 50;
            updateUI();
        };
    }

    // Dragging handler on the card's photo box
    const photoContainer = document.querySelector('#idCardTabContent .student-id-photo-container');
    if (photoContainer) {
        photoContainer.style.cursor = 'grab';
        let isDragging = false;
        let startX = 0, startY = 0;
        let initX = 50, initY = 50;

        const startDrag = (cx, cy) => {
            isDragging = true;
            startX = cx;
            startY = cy;
            initX = parseInt(posXRange.value) || 50;
            initY = parseInt(posYRange.value) || 50;
            photoContainer.style.cursor = 'grabbing';
        };

        const moveDrag = (cx, cy) => {
            if (!isDragging) return;
            const dx = cx - startX;
            const dy = cy - startY;
            const newX = Math.max(0, Math.min(100, Math.round(initX - (dx / 92) * 100)));
            const newY = Math.max(0, Math.min(100, Math.round(initY - (dy / 110) * 100)));
            posXRange.value = newX;
            posYRange.value = newY;
            updateUI();
        };

        const stopDrag = () => {
            if (!isDragging) return;
            isDragging = false;
            photoContainer.style.cursor = 'grab';
        };

        photoContainer.onmousedown = (e) => { e.preventDefault(); startDrag(e.clientX, e.clientY); };
        window.addEventListener('mousemove', (e) => { if (isDragging) { e.preventDefault(); moveDrag(e.clientX, e.clientY); } });
        window.addEventListener('mouseup', stopDrag);

        photoContainer.ontouchstart = (e) => { if (e.touches && e.touches.length === 1) startDrag(e.touches[0].clientX, e.touches[0].clientY); };
        window.addEventListener('touchmove', (e) => { if (isDragging && e.touches && e.touches.length === 1) moveDrag(e.touches[0].clientX, e.touches[0].clientY); });
        window.addEventListener('touchend', stopDrag);

        photoContainer.onwheel = (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -4 : 4;
            zoomRange.value = Math.max(80, Math.min(250, parseInt(zoomRange.value) + delta));
            updateUI();
        };
    }

    if (saveBtn) {
        saveBtn.onclick = async () => {
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Saving...';
            const zVal = (parseFloat(zoomRange.value) / 100).toFixed(2);
            const yVal = parseInt(posYRange.value);
            const xVal = parseInt(posXRange.value);

            const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'enrollNo']);
            try {
                const res = await fetch('/api/student/photo-adjust', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        enrollNo: enroll,
                        photoZoom: parseFloat(zVal),
                        photoPosY: yVal,
                        photoPosX: xVal
                    })
                });
                const data = await res.json();
                if (data.success) {
                    student.photoZoom = parseFloat(zVal);
                    student.photoPosY = yVal;
                    student.photoPosX = xVal;
                    sessionStorage.setItem('anwariyya_logged_student', JSON.stringify(student));
                    alert('ID card photo adjustments saved successfully! / ഫോട്ടോ ക്രമീകരണം വിജയകരമായി സേവ് ചെയ്തു.');
                } else {
                    alert(data.message || 'Error saving photo adjustments.');
                }
            } catch (err) {
                console.error('Photo adjust error:', err);
                student.photoZoom = parseFloat(zVal);
                student.photoPosY = yVal;
                student.photoPosX = xVal;
                sessionStorage.setItem('anwariyya_logged_student', JSON.stringify(student));
                alert('ID card photo adjustments saved locally.');
            } finally {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="bi bi-check2-circle me-1"></i> Save Adjustment';
            }
        };
    }
}

function openPrintIdCardWindow(student) {
    const cardHTML = generateStudentIdCardHTML(student);
    const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || 'ID';

    const docHTML = `<!DOCTYPE html>
<html>
<head>
    <base href="${window.location.href}">
    <title>Student ID Card - ${enroll}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=Anek+Malayalam:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 landscape; margin: 8mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; color: #000; background: #fff; margin: 0; padding: 20px; display: flex; flex-wrap: wrap; gap: 20px; justify-content: center; align-items: center; min-height: 98vh; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .id-card-front { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        @media print {
            body { padding: 0; min-height: auto; }
            .id-card-front { box-shadow: none !important; border: 1.5px solid #000 !important; page-break-inside: avoid; }
        }
    </style>
</head>
<body>
    ${cardHTML}
</body>
</html>`;

    const printWindow = window.open('', '_blank', 'height=650,width=850');
    if (!printWindow) {
        alert("Popup blocker prevented printing. Please allow popups and try again.");
        return;
    }
    printWindow.document.open();
    printWindow.document.write(docHTML);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(function () { printWindow.print(); }, 400);
}

function downloadStudentIdCardPDF(student) {
    if (!window.html2pdf) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
        document.head.appendChild(script);
        alert("PDF engine is loading. Please try again in 2 seconds.");
        return;
    }

    const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || 'ID';
    const container = document.createElement('div');
    container.style.padding = '15px';
    container.style.background = '#ffffff';
    container.innerHTML = generateStudentIdCardHTML(student);

    const opt = {
        margin: 5,
        filename: `ID_Card_${enroll}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 3, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };
    window.html2pdf().set(opt).from(container).save();
}

// --- Student Hall Ticket Rendering & Printing ---
function formatDateStrInPortal(startDate, dayOffset) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + dayOffset);
    return d.toISOString().slice(0, 10);
}

function timeFormatter(val) {
    if (!val || val === '-') return '09:30 AM - 12:30 PM';
    return val;
}

function getAssignedSubjectsForStudentInPortal(course, year) {
    const rawCourse = String(course || '').trim();
    const rawYear = String(year || '').trim();
    const normCourse = rawCourse.toLowerCase();
    const normYear = rawYear.toLowerCase();

    const defaultSubjectPresets = {
        'muthawal': {
            '9': ['Nahwu (Grammar)', 'Fiqh (Jurisprudence)', 'Thafseer', 'Hadeesh', 'Saraph', 'Mantheq'],
            '10': ['Thafseer (Advanced)', 'Hadeesh (Advanced)', 'Usul ul Fiqh', 'Balagath', 'Fiqh', 'Islamic History']
        },
        'shareeath': {
            '1': ['Fiqh', 'Thafseer', 'Nahwu', 'Saraph', 'Hadeesh', 'Thareekh'],
            '2': ['Fiqh', 'Thafseer', 'Nahwu', 'Hadeesh', 'Saraph', 'Mantheq'],
            '3': ['Thafseer', 'Hadeesh', 'Usul ul Fiqh', 'Balagath', 'Fiqh', 'Islamic History'],
            '4': ['Advanced Fiqh', 'Thafseer Ibn Kathir', 'Bulughul Maram', 'Balagath', 'Arabic Literature'],
            '5': ['Fathul Mueen', 'Thafseer Jalalain', 'Mishkathul Masabih', 'Logic & Philosophy', 'Usul ul Hadeesh'],
            '6': ['Higher Jurisprudence', 'Quranic Sciences', 'Comparative Religion', 'Hadith Studies', 'Arabic Grammar'],
            '7': ['Fathul Bari (Hadith)', 'Comparative Fiqh', 'Islamic Philosophy', 'Research Methodology', 'Arabic Rhetoric'],
            '8': ['Grand Thesis & Tafseer', 'Hadith Criticism', 'Islamic Law & Jurisprudence', 'Advanced Rhetoric', 'Islamic Civilization'],
            '9': ['Nahwu (Grammar)', 'Fiqh (Jurisprudence)', 'Thafseer', 'Hadeesh', 'Saraph', 'Mantheq'],
            '10': ['Thafseer (Advanced)', 'Hadeesh (Advanced)', 'Usul ul Fiqh', 'Balagath', 'Fiqh', 'Islamic History'],
            'mukhthasar': ['Fiqh', 'Thafseer', 'Nahwu', 'Hadeesh', 'Tajweed'],
            '+1': ['Advanced Fiqh', 'Thafseer Ibn Kathir', 'Bulughul Maram', 'Balagath', 'Arabic Literature'],
            '+2': ['Fathul Mueen', 'Thafseer Jalalain', 'Mishkathul Masabih', 'Logic & Philosophy', 'Usul ul Hadeesh'],
            'd1': ['Higher Jurisprudence', 'Quranic Sciences', 'Comparative Religion', 'Hadith Studies', 'Arabic Grammar'],
            'd2': ['Fathul Bari (Hadith)', 'Comparative Fiqh', 'Islamic Philosophy', 'Research Methodology', 'Arabic Rhetoric'],
            'd3': ['Grand Thesis & Tafseer', 'Hadith Criticism', 'Islamic Law & Jurisprudence', 'Advanced Rhetoric', 'Islamic Civilization']
        },
        'hifz': {
            '1': ['Hifzul Quran', 'Tajweed', 'Islamic Studies', 'Malayalam', 'English'],
            '2': ['Hifzul Quran', 'Tajweed', 'Islamic Studies', 'Malayalam', 'English'],
            '3': ['Hifzul Quran', 'Tajweed', 'Islamic Studies', 'Malayalam', 'English']
        }
    };

    const cleanCourse = normCourse.includes('muthawal') || normYear === '9' || normYear === '10' ? 'muthawal' : (normCourse.includes('hifz') ? 'hifz' : 'shareeath');
    const cleanYear = normYear.replace(/[^0-9+d]/g, '');

    if (defaultSubjectPresets[cleanCourse]) {
        if (defaultSubjectPresets[cleanCourse][normYear]) return defaultSubjectPresets[cleanCourse][normYear];
        if (defaultSubjectPresets[cleanCourse][cleanYear]) return defaultSubjectPresets[cleanCourse][cleanYear];
        const firstKey = Object.keys(defaultSubjectPresets[cleanCourse])[0];
        return defaultSubjectPresets[cleanCourse][firstKey];
    }

    if (normYear === '9') return defaultSubjectPresets.muthawal['9'];
    if (normYear === '10') return defaultSubjectPresets.muthawal['10'];

    return ['Subject 1', 'Subject 2', 'Subject 3', 'Subject 4', 'Subject 5'];
}

function renderStudentHallTicketTab(student, serverExamTimetable) {
    const hallTicketContainer = document.getElementById('myHallTicketContent');
    if (!hallTicketContainer) return;

    let examTt = serverExamTimetable;
    if (!examTt || examTt.length === 0) {
        try {
            examTt = JSON.parse(localStorage.getItem('anwariyya_exam_timetable')) || [];
        } catch (e) { examTt = []; }
    }

    const name = student.Name || student.StudentName || 'Student';
    const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'Enroll No.', 'enrollNo']) || '-';
    const course = getStudentProp(student, ['Course', 'course', 'Class', 'class']) || 'Shareeath';
    const currentYear = String(student.CurrentYear || student.Year || student.year || '1').trim();

    let mainCourse = course;
    let subClass = currentYear;

    if (course.includes('-')) {
        const parts = course.split('-').map(p => p.trim());
        mainCourse = parts[0];
        subClass = parts[1] || currentYear;
    }

    // Auto-map Class 9 and 10 to Muthawal
    if (subClass === '9' || subClass === '10' || mainCourse.toLowerCase().includes('muthawal')) {
        if (!mainCourse.toLowerCase().includes('muthawal')) {
            mainCourse = 'Muthawal';
        }
    }

    const assignedSubjects = getAssignedSubjectsForStudentInPortal(mainCourse, subClass);

    const startDate = new Date('2026-10-15');
    const studentTt = assignedSubjects.map((subj, idx) => {
        const normSubj = String(subj || '').trim().toLowerCase();
        let match = (examTt || []).find(item => {
            const itemSubj = String(item.subject || item['Subject'] || '').trim().toLowerCase();
            const courseMatch = !item.course || String(item.course).trim().toLowerCase() === mainCourse.toLowerCase();
            const classMatch = !item.year || !item.class || String(item.year || item.class).trim().toLowerCase() === subClass.toLowerCase();
            return itemSubj === normSubj && courseMatch && classMatch;
        });

        if (!match) {
            match = (examTt || []).find(item => {
                return String(item.subject || item['Subject'] || '').trim().toLowerCase() === normSubj;
            });
        }

        if (match) {
            return {
                subject: subj,
                date: match.date || match['Date'] || formatDateStrInPortal(startDate, idx),
                time: timeFormatter(match.time || match['Time']),
                room: match.room || match['Room'] || 'Hall A'
            };
        }

        return {
            subject: subj,
            date: formatDateStrInPortal(startDate, idx),
            time: '09:30 AM - 12:30 PM',
            room: 'Hall A'
        };
    });

    const hasUploadedTimetable = examTt && examTt.length > 0;

    let rowsHtml = studentTt.map((item, idx) => `
        <tr>
            <td class="fw-bold text-center">${idx + 1}</td>
            <td class="fw-bold text-dark text-start">${item.subject}</td>
            <td><span class="badge bg-light text-dark border px-2 py-1">${item.date}</span></td>
            <td><span class="badge bg-info-subtle text-info-emphasis border px-2 py-1">${item.time}</span></td>
            <td><span class="badge bg-secondary-subtle text-secondary-emphasis border px-2 py-1">${item.room}</span></td>
        </tr>
    `).join('');

    hallTicketContainer.innerHTML = `
        <div class="text-start">
            <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 pb-3 border-bottom gap-2">
                <div>
                    <h5 class="fw-bold text-dark mb-1"><i class="bi bi-card-heading text-warning me-2"></i>Official Examination Hall Ticket</h5>
                    <p class="text-muted small mb-0">Annual Examination 2026 | Anwariyya Arabic College</p>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span class="badge ${hasUploadedTimetable ? 'bg-success' : 'bg-primary'} px-3 py-2 fw-semibold">
                        <i class="bi ${hasUploadedTimetable ? 'bi-check-circle-fill' : 'bi-clock-history'} me-1"></i>
                        ${hasUploadedTimetable ? 'Official Timetable Published' : 'Provisional Timetable'}
                    </span>
                    <button type="button" class="btn btn-warning fw-bold shadow-sm" id="printStudentHallTicketBtn">
                        <i class="bi bi-printer me-1"></i> Print Hall Ticket
                    </button>
                </div>
            </div>

            <div class="row g-3 mb-4 bg-light p-3 rounded-3 border">
                <div class="col-6 col-md-3">
                    <span class="text-muted d-block small text-uppercase fw-semibold">Candidate Name:</span>
                    <strong class="text-dark">${name}</strong>
                </div>
                <div class="col-6 col-md-3">
                    <span class="text-muted d-block small text-uppercase fw-semibold">Enrollment No:</span>
                    <strong class="text-dark font-monospace">${enroll}</strong>
                </div>
                <div class="col-6 col-md-3">
                    <span class="text-muted d-block small text-uppercase fw-semibold">Course / Program:</span>
                    <strong class="text-dark">${mainCourse}</strong>
                </div>
                <div class="col-6 col-md-3">
                    <span class="text-muted d-block small text-uppercase fw-semibold">Class / Year:</span>
                    <strong class="text-dark">Class ${subClass}</strong>
                </div>
            </div>

            <div class="table-responsive rounded-3 border mb-3">
                <table class="table table-hover align-middle mb-0 text-center">
                    <thead class="table-dark">
                        <tr>
                            <th style="width: 8%;">#</th>
                            <th style="width: 40%; text-align: left;">Subject Name</th>
                            <th style="width: 20%;">Date</th>
                            <th style="width: 20%;">Time</th>
                            <th style="width: 12%;">Room</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>

            <div class="alert alert-warning border-0 small mb-0">
                <i class="bi bi-exclamation-circle-fill me-2"></i><strong>Important Note:</strong> Candidates must bring a printed copy of this Hall Ticket along with their official Student ID Card to the Examination Hall.
            </div>
        </div>
    `;

    document.getElementById('printStudentHallTicketBtn')?.addEventListener('click', () => {
        openStudentPrintHallTicketWindow(student, studentTt, {
            examName: 'Annual Examination 2026',
            academicYear: '2025 - 2026',
            examCenter: 'Anwariyya Main Exam Hall'
        });
    });
}

function openStudentPrintHallTicketWindow(student, timetable, examConfig) {
    const enroll = getStudentProp(student, ['EnrollNo', 'Enroll No', 'enrollNo']) || '#N/A';
    const name = getStudentProp(student, ['Name', 'StudentName']) || 'Student';
    const course = getStudentProp(student, ['Course', 'course', 'Class', 'class']) || 'Shareeath';
    const currentYear = String(student.CurrentYear || student.Year || student.year || '1').trim();
    const father = getStudentProp(student, ['FatherName', 'Father Name', 'Father', 'Guardian']) || '-';
    const photo = student.photo;

    const photoHTML = photo
        ? `<div class="photo-box"><img src="${photo}" alt="Photo"></div>`
        : `<div class="photo-placeholder">PASTE PASSPORT PHOTO</div>`;

    const qrData = `ANWARIYYA ARABIC COLLEGE\nDOCUMENT: HALL TICKET\nNAME: ${(name).toUpperCase()}\nENROLL NO: ${enroll}\nCOURSE: ${course} (CLASS ${currentYear})\nEXAM: ${examConfig.examName}\nYEAR: ${examConfig.academicYear}\nCENTER: ${examConfig.examCenter}\nSTATUS: VERIFIED`;
    const qrHTML = `<div class="qr-box"><img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}" alt="QR"><div style="font-size:8px; font-weight:bold; color:#000; text-align:center; padding:1px 0;">HALL TICKET QR</div></div>`;

    const ttRowsHtml = timetable.map((item, idx) => `
        <tr>
            <td style="text-align:center; font-weight:bold; color:#000;">${idx + 1}</td>
            <td style="font-weight:700; color:#000;">${item.subject}</td>
            <td style="color:#111;">${item.date}</td>
            <td style="color:#111;">${item.time}</td>
            <td style="color:#111;">${item.room}</td>
            <td style="border-left: 1px solid #000;"></td>
        </tr>
    `).join('');

    const frameHTML = `
        <div class="print-frame">
            <img src="../../../assets/images/image.png" class="watermark-logo" alt="Watermark">
            
            <div class="header-bar">
                <div class="logo-box">
                    <img src="../../../assets/images/image.png" alt="Logo">
                </div>
                <div class="title-box">
                    <h1 class="college-en">Anwariyya Arabic College</h1>
                    <div class="college-ml">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                    <div class="doc-badge">EXAMINATION HALL TICKET / ADMIT CARD - ${examConfig.academicYear}</div>
                </div>
                <div class="media-box">
                    ${qrHTML}
                    ${photoHTML}
                </div>
            </div>

            <div class="meta-bar">
                <div class="meta-item"><span class="meta-label">EXAMINATION:</span> <span class="meta-value">${examConfig.examName}</span></div>
                <div class="meta-item"><span class="meta-label">ACADEMIC YEAR:</span> <span class="meta-value">${examConfig.academicYear}</span></div>
                <div class="meta-item"><span class="meta-label">EXAM CENTER:</span> <span class="meta-value">${examConfig.examCenter}</span></div>
            </div>

            <div class="section-ribbon">
                <span>CANDIDATE IDENTIFICATION DETAILS</span>
                <span class="ml-title">പരീക്ഷാർത്ഥിയുടെ വിവരങ്ങൾ</span>
            </div>
            <table class="grid-table">
                <tbody>
                    <tr>
                        <td class="label-col">REGISTER / ENROLL NO</td><td class="val-col" style="color:#000; font-size:13px;">${enroll}</td>
                        <td class="label-col">CANDIDATE NAME</td><td class="val-col" style="color:#000; font-size:13px;">${name}</td>
                    </tr>
                    <tr>
                        <td class="label-col">COURSE / CLASS</td><td class="val-col" style="color:#000;">${course} (Class ${currentYear})</td>
                        <td class="label-col">FATHER / GUARDIAN</td><td class="val-col" style="color:#000;">${father}</td>
                    </tr>
                </tbody>
            </table>

            <div class="section-ribbon" style="margin-top:14px;">
                <span>EXAMINATION TIMETABLE & INVIGILATOR LOG</span>
                <span class="ml-title">പരീക്ഷാ സമയവിവരപ്പട്ടിക</span>
            </div>
            <table class="timetable-table">
                <thead>
                    <tr>
                        <th style="width: 6%; text-align:center;">#</th>
                        <th style="width: 36%;">SUBJECT NAME / വിഷയം</th>
                        <th style="width: 16%;">DATE</th>
                        <th style="width: 20%;">TIME</th>
                        <th style="width: 10%;">ROOM</th>
                        <th style="width: 12%;">INVIGILATOR SIGN</th>
                    </tr>
                </thead>
                <tbody>
                    ${ttRowsHtml.length > 0 ? ttRowsHtml : '<tr><td colspan="6" style="text-align:center; padding:12px; color:#666;">No subjects assigned for this course/class.</td></tr>'}
                </tbody>
            </table>

            <div class="instructions-box">
                <strong>RULES & INSTRUCTIONS FOR CANDIDATES / പരീക്ഷാർത്ഥികൾക്കുള്ള നിർദ്ദേശങ്ങൾ:</strong>
                <ol>
                    <li>Candidates must bring this Hall Ticket along with College ID Card to the Examination Hall. <span class="ml-text">(പരീക്ഷാ ഹാളിൽ ഹാൾ ടിക്കറ്റും തിരിച്ചറിയൽ കാർഡും നിർബന്ധമായും കൊണ്ടുവരേണ്ടതാണ്.)</span></li>
                    <li>Report at the examination venue at least 15 minutes prior to commencement. <span class="ml-text">(പരീക്ഷ ആരംഭിക്കുന്നതിന് 15 മിനിറ്റ് മുൻപ് ഹാളിൽ പ്രവേശിക്കുക.)</span></li>
                    <li>Mobile phones, smart watches, electronic devices & study notes are strictly prohibited. <span class="ml-text">(മൊബൈൽ ഫോൺ, ഇലക്ട്രോണിക് ഉപകരണങ്ങൾ എന്നിവ ഹാളിൽ നിരോധിച്ചിരിക്കുന്നു.)</span></li>
                </ol>
            </div>

            <div class="footer-signatures">
                <div class="sig-block">
                    <div class="sig-line">Candidate Signature / പരീക്ഷാർത്ഥി</div>
                </div>
                <div class="sig-block">
                    <div class="sig-line">Controller of Examinations</div>
                </div>
                <div class="sig-block">
                    <div class="sig-line">Principal / College Seal</div>
                </div>
            </div>
        </div>
    `;

    const docHTML = `<!DOCTYPE html>
<html>
<head>
    <title>Examination Hall Ticket - ${enroll}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;600;700&family=Amiri:wght@700;800&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 portrait; margin: 8mm 10mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; color: #000; background: #fff; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .print-frame { border: 2px solid #000; padding: 18px; position: relative; min-height: 98vh; }
        .watermark-logo { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.04; width: 380px; filter: grayscale(100%); pointer-events: none; z-index: 0; border-radius: 50%; }
        
        .header-bar { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 12px; position: relative; z-index: 1; }
        .logo-box { width: 75px; text-align: left; }
        .logo-box img { width: 65px; height: 65px; border-radius: 50%; border: 1.5px solid #000; filter: grayscale(100%); object-fit: cover; }
        .title-box { text-align: center; flex-grow: 1; padding: 0 10px; }
        .college-en { font-size: 20px; font-weight: 800; color: #000; text-transform: uppercase; letter-spacing: 0.5px; margin: 0; }
        .college-ml { font-family: 'Anek Malayalam', sans-serif; font-size: 14px; color: #222; font-weight: 700; margin: 2px 0 5px; }
        .doc-badge { display: inline-block; background: #f0f0f0; border: 1.5px solid #000; color: #000; font-size: 10.5px; font-weight: 800; letter-spacing: 0.5px; padding: 3px 14px; border-radius: 4px; text-transform: uppercase; }
        
        .media-box { display: flex; gap: 8px; align-items: center; }
        .qr-box, .photo-box { border: 1.5px solid #000; border-radius: 4px; overflow: hidden; background: #fff; text-align: center; }
        .qr-box img { width: 68px; height: 68px; display: block; filter: grayscale(100%); }
        .photo-box img { width: 78px; height: 92px; object-fit: cover; display: block; }
        .photo-placeholder { width: 78px; height: 92px; display: flex; align-items: center; justify-content: center; font-size: 8px; font-weight: bold; color: #555; background: #f8f9fa; border: 1px dashed #777; text-align: center; padding: 4px; }
        
        .meta-bar { display: flex; justify-content: space-between; align-items: center; background: #f8f9fa; border: 1px solid #ccc; border-radius: 4px; padding: 7px 12px; margin-bottom: 12px; font-size: 11.5px; position: relative; z-index: 1; }
        .meta-item { display: flex; gap: 4px; align-items: center; }
        .meta-label { font-weight: 600; color: #444; }
        .meta-value { font-weight: 700; color: #000; }

        .section-ribbon { background: #111; color: #ffffff; font-size: 10.5px; font-weight: 700; letter-spacing: 0.5px; padding: 4px 10px; border-radius: 2px; margin: 10px 0 6px; display: flex; justify-content: space-between; align-items: center; }
        .section-ribbon .ml-title { font-family: 'Anek Malayalam', sans-serif; font-weight: 600; font-size: 11.5px; }
        
        .grid-table { width: 100%; border-collapse: collapse; margin-bottom: 4px; position: relative; z-index: 1; }
        .grid-table td { padding: 6px 8px; font-size: 11.5px; border: 1px solid #ccc; vertical-align: top; }
        .grid-table .label-col { width: 24%; font-weight: 700; color: #333; background: #f4f4f4; }
        .grid-table .val-col { width: 26%; font-weight: 700; color: #000; }
        
        .timetable-table { width: 100%; border-collapse: collapse; margin-top: 4px; position: relative; z-index: 1; }
        .timetable-table th { background: #e9ecef; color: #000; font-size: 10.5px; font-weight: 800; padding: 6px 8px; border: 1px solid #000; text-align: left; }
        .timetable-table td { border: 1px solid #ccc; padding: 6px 8px; font-size: 11px; vertical-align: middle; color: #000; }

        .instructions-box { border: 1px dashed #333; background: #fafafa; padding: 8px 12px; border-radius: 4px; font-size: 10px; color: #111; margin: 14px 0 20px; line-height: 1.4; position: relative; z-index: 1; }
        .instructions-box ol { margin: 4px 0 0 16px; padding: 0; }
        .instructions-box li { margin-bottom: 3px; }
        .instructions-box .ml-text { font-family: 'Anek Malayalam', sans-serif; color: #333; font-weight: 600; }

        .footer-signatures { display: flex; justify-content: space-between; margin-top: 25px; padding: 0 10px; position: relative; z-index: 1; page-break-inside: avoid; }
        .sig-block { width: 160px; text-align: center; }
        .sig-line { border-top: 1.5px solid #000; padding-top: 4px; font-size: 10.5px; font-weight: 700; color: #000; }
    </style>
</head>
<body>
    ${frameHTML}
</body>
</html>`;

    const printWindow = window.open('', '_blank', 'height=650,width=900');
    if (!printWindow) {
        alert("Popup blocker prevented printing. Please allow popups.");
        return;
    }
    printWindow.document.write(docHTML);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(function () {
        printWindow.print();
    }, 400);
}