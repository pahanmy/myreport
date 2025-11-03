// Firebase Imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getStorage, ref, getDownloadURL, uploadBytes } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-storage.js";
import { getFirestore, doc, getDoc, setDoc, increment, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

document.addEventListener('DOMContentLoaded', async function() {
    
    // --- PRE-INITIALIZATION SETUP ---
    const form = document.getElementById('report-form');
    const loadingOverlay = document.getElementById('loading-overlay');
    const imageArea = document.getElementById('image-area');
    const imageCollage = document.getElementById('image-collage');
    const addAttendeeBtn = document.getElementById('add-attendee-btn');
    const kehadiranList = document.getElementById('kehadiran-list');
    const galleryUploadInput = document.getElementById('upload-gallery-imgs');
    const printButton = document.getElementById('print-button');
    const pdfButton = document.getElementById('pdf-button');
    const pngButton = document.getElementById('png-button');
    const jpegButton = document.getElementById('jpeg-button');
    const telegramButton = document.getElementById('telegram-button');
    const whatsappButton = document.getElementById('whatsapp-button');
    const globalAiBtn = document.getElementById('global-ai-btn');
    const generateReportBtn = document.getElementById('generate-report-btn');
    const resetFormBtn = document.getElementById('reset-form-btn');
    const actionButtonsContainer = document.getElementById('action-buttons-container');
    const notificationToast = document.getElementById('notification-toast');
    const notificationMessage = document.getElementById('notification-message');
    const layoutRadios = document.querySelectorAll('input[name="layout-choice"]');
    const gallerySizeRadios = document.querySelectorAll('input[name="gallery-size-choice"]');
    const previewMainFlexContainer = document.getElementById('preview-main-flex-container');
    const previewTextColumn = document.getElementById('preview-text-column');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const htmlEl = document.documentElement;
    const advancedSettingsToggle = document.getElementById('advanced-settings-toggle');
    const advancedSettingsContent = document.getElementById('advanced-settings-content');
    const advancedSettingsIcon = document.getElementById('advanced-settings-icon');
    const toggleMainLogoCb = document.getElementById('toggle-main-logo-cb');
    const logoUploadContainer = document.getElementById('logo-upload-container');
    const backgroundTypeRadios = document.querySelectorAll('input[name="background-type"]');
    const backgroundUploadContainer = document.getElementById('background-upload-container');
    const backgroundColorContainer = document.getElementById('background-color-container');
    const colorPalette = document.getElementById('color-palette');
    const uploadBackgroundImg = document.getElementById('upload-background-img');
    const laporanPreviewEl = document.getElementById('laporan-preview');
    const previewContentWrapper = document.getElementById('preview-content-wrapper');
    const donationModal = document.getElementById('donation-modal');
    const openDonationModalBtn = document.getElementById('open-donation-modal');
    const closeDonationModalBtn = document.getElementById('close-donation-modal');
    const donationConfirmBtn = document.getElementById('donation-confirm-btn');
    const donationContent = document.getElementById('donation-content');
    const donationThanks = document.getElementById('donation-thanks');
    const durationRadios = document.querySelectorAll('input[name="program_duration"]');
    const singleDateContainer = document.getElementById('single-date-container');
    const multiDateContainer = document.getElementById('multi-date-container');
    const pickSingleDateBtn = document.getElementById('pick-single-date-btn');
    const pickStartDateBtn = document.getElementById('pick-start-date-btn');
    const pickEndDateBtn = document.getElementById('pick-end-date-btn');
    const confirmationModal = document.getElementById('confirmation-modal');
    const confirmationMessageEl = document.getElementById('confirmation-message');
    const confirmBtn = document.getElementById('confirm-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const reporterNameInput = document.getElementById('reporter-name');
    const reporterPositionInput = document.getElementById('reporter-position');
    const reporterOrgInput = document.getElementById('reporter-organization');
    const reporterPhotoInput = document.getElementById('reporter-photo-upload');
    const assignedSchoolRadios = document.querySelectorAll('input[name="at_assigned_school"]');
    const locationInput = document.getElementById('location-input');
    
    const sectionsContainer = document.getElementById('sections-container');
    const addCustomSectionBtn = document.getElementById('add-custom-section-btn');
    const previewSectionsContainer = document.getElementById('preview-sections-container');

    // Feedback elements
    const openFeedbackModalBtn = document.getElementById('open-feedback-modal-btn');
    const closeFeedbackModalBtn = document.getElementById('close-feedback-modal');
    const feedbackModal = document.getElementById('feedback-modal');
    const feedbackForm = document.getElementById('feedback-form');
    const feedbackFeelings = document.getElementById('feedback-feelings');
    const feedbackTableBody = document.getElementById('feedback-table-body');

    // Icon Picker elements
    const iconPickerModal = document.getElementById('icon-picker-modal');
    const closeIconPickerBtn = document.getElementById('close-icon-picker-btn');
    const iconGrid = document.getElementById('icon-grid');
    let currentIconElementToUpdate = null;
    
    let auth;
    let storage;
    let db;
    let appId = 'default-app-id';
    let fileObjects = { mainLogo: null, background: null, reporterPhoto: null };
    let galleryItems = [];
    let selectedFeeling = null;
    let gallerySortable = null;
    
    const textareaMappings = {
        'objektif': { 'title': 'OBJEKTIF', 'icon': 'fa-bullseye', 'color': 'blue' },
        'pengisian': { 'title': 'PENGISIAN', 'icon': 'fa-pencil-alt', 'color': 'purple' },
        'impak': { 'title': 'IMPAK', 'icon': 'fa-chart-line', 'color': 'green' },
        'refleksi': { 'title': 'REFLEKSI', 'icon': 'fa-lightbulb', 'color': 'orange' }
    };

    // --- PENTING: PENGURUSAN API KEY ---
    // Kunci API anda tidak sepatutnya diletakkan terus di dalam kod seperti ini dalam aplikasi sebenar.
    // Ini adalah risiko keselamatan kerana sesiapa sahaja boleh mencurinya.
    // CARA YANG BETUL: Simpan kunci API ini dalam 'environment variable' di platform hosting anda
    // dan buat panggilan API melalui fungsi backend (seperti Cloud Function) yang selamat.
    // Fungsi backend ini akan menerima permintaan daripada aplikasi anda, menambah kunci API secara rahsia,
    // dan kemudian memajukan permintaan tersebut ke Google.
    // Untuk tujuan demonstrasi dan supaya aplikasi ini berfungsi dalam persekitaran ini, kami meletakkannya sebagai pemboleh ubah.
    const apiKey = "AIzaSyBeyWwLxNZ4jI7V__uoJKobQlzvspx1cJo";

    // --- FUNCTION DECLARATIONS ---

    const updateVisitCounter = async () => {
        const counterEl = document.getElementById('visits-counter');
        if (!counterEl || !db) return;
        const counterSpan = counterEl.querySelector('span');

        const counterRef = doc(db, "myopr-usage", "main-counter");

        try {
            await setDoc(counterRef, { visits: increment(1) }, { merge: true });
            const counterSnap = await getDoc(counterRef);

            if (counterSnap.exists()) {
                const count = counterSnap.data().visits;
                counterSpan.textContent = `${count.toLocaleString('en-US')} Views`;
            } else {
                 counterSpan.textContent = `1 View`;
            }
        } catch (error) {
            console.error('Error updating visit count:', error);
            counterSpan.textContent = `Gagal Dimuat`;
        }
    };

    const listenForGenerationCount = () => {
        const counterEl = document.getElementById('generations-counter');
        if (!counterEl || !db) return;
        const counterSpan = counterEl.querySelector('span');

        const generationsRef = collection(db, "myopr-generations");
        const q = query(generationsRef);

        onSnapshot(q, (snapshot) => {
            const count = snapshot.size;
             counterSpan.textContent = `${count.toLocaleString('ms-MY')} Dijana`;
        }, (error) => {
            console.error("Error listening for generation count:", error);
            counterSpan.textContent = 'Gagal Dimuat';
        });
    };


    function showNotification(message, isError = true) {
        notificationMessage.textContent = message;
        notificationToast.classList.remove('bg-red-500', 'bg-blue-500');
        notificationToast.classList.add(isError ? 'bg-red-500' : 'bg-blue-500');
        notificationToast.classList.remove('hidden');
        setTimeout(() => {
            notificationToast.classList.add('hidden');
        }, 3000);
    }

    const handleLocationSync = () => {
        const isAtAssignedSchool = document.querySelector('input[name="at_assigned_school"]:checked').value === 'ya';
        
        if (isAtAssignedSchool) {
            const locationValue = locationInput.value;
            reporterOrgInput.value = locationValue;
            reporterOrgInput.disabled = true;
            reporterOrgInput.classList.add('bg-gray-200', 'dark:bg-gray-600');
        } else {
            reporterOrgInput.disabled = false;
            reporterOrgInput.classList.remove('bg-gray-200', 'dark:bg-gray-600');
        }
        updateReporterPreview();
        updateHeaderInfo();
    };

    // --- MAIN LOGIC ---

    // --- FIREBASE SETUP ---
    try {
        // --- PENTING: KESELAMATAN FIREBASE ---
        // Konfigurasi ini selamat untuk berada di kod bahagian klien (client-side),
        // TETAPI anda WAJIB melindungi pangkalan data anda dengan:
        // 1. Firestore Security Rules: Pastikan hanya pengguna yang sah boleh membaca/menulis data.
        //    (Aplikasi ini menggunakan pengesahan tanpa nama (anonymous auth) sebagai lapisan asas).
        // 2. Firebase App Check: Sahkan bahawa permintaan datang daripada aplikasi anda yang sebenar, bukan dari skrip berniat jahat.
        const firebaseConfig = {
            apiKey: "AIzaSyC54-EHhZNGnhKbEy5zfXjx769uhFXaMgc",
            authDomain: "myopr-6662e.firebaseapp.com",
            projectId: "myopr-6662e",
            storageBucket: "myopr-6662e.appspot.com",
            messagingSenderId: "212575169057",
            appId: "1:212575169057:web:4616fe29094c02c319d160"
        };

        const app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        storage = getStorage(app);
        db = getFirestore(app);
        
        await signInAnonymously(auth);
        console.log("Firebase authentication successful (anonymously).");
        
        appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        
    } catch (error) {
        console.error("Firebase initialization failed:", error);
        showNotification('Konfigurasi Firebase tidak dapat dimuatkan. Sila muat semula.');
    }

    // --- INITIAL UI SETUP ---
    const setDefaultDate = () => {
        const today = new Date(); // Using current date
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const formatted = `${yyyy}-${mm}-${dd}`;

        document.getElementById('report-date').value = formatted;
        document.getElementById('report-date-start').value = formatted;
        document.getElementById('report-date-end').value = formatted;
    };
    setDefaultDate();

    const setVersionDate = () => {
        const versionInfo = document.getElementById('version-info');
        const today = new Date(); // Using current date
        const formattedDate = today.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
        versionInfo.textContent = `Versi 3.3 (Dikemaskini: ${formattedDate})`;
    };
    setVersionDate();

    let attendeeCount = 0;
    let backgroundImageUrl = null;
    let backgroundColor = null;
    
    const themeColors = {
        blue: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-400', timelineDot: 'bg-blue-500', timelineLine: 'bg-blue-200' },
        purple: { bg: 'bg-purple-100', text: 'text-purple-600', border: 'border-purple-400', timelineDot: 'bg-purple-500', timelineLine: 'bg-purple-200' },
        green: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-400', timelineDot: 'bg-green-500', timelineLine: 'bg-green-200' },
        orange: { bg: 'bg-orange-100', text: 'text-orange-600', border: 'border-orange-400', timelineDot: 'bg-orange-500', timelineLine: 'bg-orange-200' },
        red: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-400', timelineDot: 'bg-red-500', timelineLine: 'bg-red-200' },
        yellow: { bg: 'bg-yellow-100', text: 'text-yellow-600', border: 'border-yellow-400', timelineDot: 'bg-yellow-500', timelineLine: 'bg-yellow-200' },
        indigo: { bg: 'bg-indigo-100', text: 'text-indigo-600', border: 'border-indigo-400', timelineDot: 'bg-indigo-500', timelineLine: 'bg-indigo-200' },
        pink: { bg: 'bg-pink-100', text: 'text-pink-600', border: 'border-pink-400', timelineDot: 'bg-pink-500', timelineLine: 'bg-pink-200' },
        gray: { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-400', timelineDot: 'bg-gray-500', timelineLine: 'bg-gray-200' }
    };

    const customSectionIcons = ['fa-star', 'fa-tag', 'fa-paperclip', 'fa-comment', 'fa-user-tie', 'fa-map-marker-alt', 'fa-trophy', 'fa-camera', 'fa-file-alt', 'fa-link', 'fa-users-cog', 'fa-chart-pie'];


    const updateText = (inputId, previewSelector) => {
        const input = document.getElementById(inputId);
        const preview = document.querySelector(previewSelector);
        if (input && preview) {
            preview.textContent = input.value.toUpperCase() || (input.placeholder ? input.placeholder.replace('cth: ','') : 'TAJUK LAPORAN ANDA');
        }
    };

    const updateReporterPreview = () => {
        const nameEl = document.getElementById('preview-nama-pelapor');
        const positionEl = document.getElementById('preview-jawatan-pelapor');
        const orgEl = document.getElementById('preview-organisasi-pelapor');
        
        const name = reporterNameInput.value.trim();
        const position = reporterPositionInput.value.trim();
        const org = reporterOrgInput.value.trim();

        nameEl.textContent = name ? name.toUpperCase() : 'NAMA PELAPOR';
        positionEl.textContent = position ? position.toUpperCase() : 'JAWATAN';
        orgEl.textContent = org ? org.toUpperCase() : 'ORGANISASI';
    };

    const updateHeaderInfo = () => {
        const locationValue = locationInput.value || locationInput.placeholder.replace('cth: ', '');
        const schoolPreview = document.querySelector('#preview-school-name');
        if (schoolPreview) {
            schoolPreview.textContent = locationValue.toUpperCase();
        }

        const duration = document.querySelector('input[name="program_duration"]:checked').value;
        const datePreview = document.querySelector('#preview-report-date');
        if (!datePreview) return;
        
        let formattedDate = 'PILIH TARIKH';

        const formatDatePart = (dateString) => {
            if (!dateString) return null;
            const dateObj = new Date(dateString);
            // Adding timeZone UTC to prevent off-by-one-day errors due to timezone conversion
            return {
                day: dateObj.toLocaleDateString('ms-MY', { day: 'numeric', timeZone: 'UTC' }),
                monthYear: dateObj.toLocaleDateString('ms-MY', { month: 'long', year: 'numeric', timeZone: 'UTC' }).toUpperCase()
            };
        };
        
        if (duration === 'sehari') {
            const dateValue = document.getElementById('report-date').value;
            if (dateValue) {
                const dateObj = new Date(dateValue);
                formattedDate = dateObj.toLocaleDateString('ms-MY', {
                    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
                }).toUpperCase();
            }
        } else {
            const startDateValue = document.getElementById('report-date-start').value;
            const endDateValue = document.getElementById('report-date-end').value;

            if(startDateValue && endDateValue) {
                const start = formatDatePart(startDateValue);
                const end = formatDatePart(endDateValue);

                if (start.monthYear === end.monthYear) {
                    if (start.day === end.day) {
                         formattedDate = `${start.day} ${start.monthYear}`;
                    } else {
                         formattedDate = `${start.day} - ${end.day} ${start.monthYear}`;
                    }
                } else {
                    formattedDate = `${start.day} ${start.monthYear} - ${end.day} ${end.monthYear}`;
                }
            } else if (startDateValue) {
                 const start = formatDatePart(startDateValue);
                 formattedDate = `${start.day} ${start.monthYear} - ...`;
            }
        }
        datePreview.textContent = formattedDate;
    };
    
    // --- SECTION RENDERING REFACTOR ---

    function generateTextareaHTML(textareaId, previewInfo) {
        const textarea = document.getElementById(textareaId);
        if (!textarea) return '';
        
        const lines = textarea.value.split('\n').filter(line => line.trim() !== '');
        const { title, icon, color } = previewInfo;

        const c = themeColors[color] || themeColors.gray;

        let contentHtml = '';

        if (lines.length > 0) {
            if (textareaId === 'pengisian') {
                contentHtml += `<div class="relative pl-9 text-xs">
                                    <div class="absolute left-4 top-2 bottom-2 w-0.5 ${c.timelineLine}"></div>`;
                lines.forEach(line => {
                    contentHtml += `<div class="relative mb-2">
                                        <div class="absolute left-[-22px] top-1 w-4 h-4 ${c.timelineDot} rounded-full border-2 border-white"></div>
                                        <p class="p-2 bg-gray-50 rounded-md">${line}</p>
                                    </div>`;
                });
                contentHtml += `</div>`;
            } else {
                contentHtml += `<div class="space-y-2 text-xs pl-9">`;
                lines.forEach(line => {
                    contentHtml += `<div class="p-2 bg-gray-50 rounded-md border-l-4 ${c.border}">${line}</div>`;
                });
                contentHtml += `</div>`;
            }
        } else {
            contentHtml = `<p class="pl-9 text-xs text-gray-400">Tiada maklumat...</p>`;
        }

        return `
            <div class="mb-2">
                <h3 class="font-bold text-sm text-gray-800 flex items-center mb-2">
                    <span class="w-7 h-7 ${c.bg} ${c.text} rounded-full flex items-center justify-center mr-2 flex-shrink-0"><i class="fas ${icon}"></i></span>
                    <span>${title}</span>
                </h3>
                ${contentHtml}
            </div>`;
    }

    function generateKehadiranHTML() {
        const attendees = document.querySelectorAll('.attendee-group');
        const c = { bg: 'bg-yellow-100', text: 'text-yellow-600' };

        let contentHtml = '';
        const validAttendees = Array.from(attendees).map(group => ({
            name: group.querySelector('.attendee-name').value.trim(),
            position: group.querySelector('.attendee-position').value.trim()
        })).filter(a => a.name !== '');

        if (validAttendees.length > 0) {
            contentHtml += `<div class="grid grid-cols-2 gap-x-4 gap-y-1 text-xs pl-9">`;
            validAttendees.forEach(attendee => {
                contentHtml += `<div class="py-1 border-b border-gray-100 break-inside-avoid">
                                    <p class="font-semibold text-gray-800">${attendee.name}</p>
                                    <p class="text-gray-500 text-[10px]">${attendee.position}</p>
                                </div>`;
            });
            contentHtml += `</div>`;
        } else {
            contentHtml = `<p class="pl-9 text-xs text-gray-400">Tiada maklumat...</p>`;
        }

        return `
            <div class="mb-2">
                <h3 class="font-bold text-sm text-gray-800 flex items-center mb-2">
                    <span class="w-7 h-7 ${c.bg} ${c.text} rounded-full flex items-center justify-center mr-2 flex-shrink-0"><i class="fas fa-users"></i></span>
                    <span>KEHADIRAN</span>
                </h3>
                ${contentHtml}
            </div>`;
    }
    
    function generateCustomSectionHTML(sectionEl) {
        const titleInput = sectionEl.querySelector('.custom-section-title');
        const contentTextarea = sectionEl.querySelector('.custom-section-content');
        const icon = sectionEl.dataset.icon || 'fa-star';
        const color = sectionEl.dataset.color || 'gray';
        
        const title = titleInput.value.trim().toUpperCase() || 'SEKSYEN TAMBAHAN';
         
        return generateTextareaHTML(contentTextarea.id, {
            title: title,
            icon: icon,
            color: color
        });
    }

    function renderAllSections() {
        previewSectionsContainer.innerHTML = '';
        const sectionElements = sectionsContainer.querySelectorAll(':scope > .section-wrapper');

        sectionElements.forEach(sectionEl => {
            const sectionId = sectionEl.dataset.sectionId;
            if (sectionId === 'kehadiran') {
                previewSectionsContainer.innerHTML += generateKehadiranHTML();
            } else if (textareaMappings[sectionId]) {
                previewSectionsContainer.innerHTML += generateTextareaHTML(sectionId, textareaMappings[sectionId]);
            } else if (sectionEl.classList.contains('custom-section')) {
                 previewSectionsContainer.innerHTML += generateCustomSectionHTML(sectionEl);
            }
        });
    }

    function initializePreview() {
        updateText('sub-tajuk', '#preview-user-title');
        updateImageLayout();
        updateHeaderInfo();
        updateReporterPreview();
        renderAllSections();
        applyLayout(document.querySelector('input[name="layout-choice"]:checked').value);
        applyGalleryLayout(document.querySelector('input[name="gallery-size-choice"]:checked').value);
    }
    
    form.addEventListener('input', (e) => {
        if (e.target.id === 'sub-tajuk') {
            updateText('sub-tajuk', '#preview-user-title');
        } else if (e.target.id.includes('report-date')) {
            updateHeaderInfo();
        } else {
            renderAllSections();
        }
        
        if (!actionButtonsContainer.classList.contains('hidden')) {
            actionButtonsContainer.classList.add('hidden');
            generateReportBtn.disabled = false;
            generateReportBtn.innerHTML = '<i class="fas fa-file-export mr-2"></i>Jana Laporan';
            generateReportBtn.classList.replace('bg-gray-400', 'bg-blue-600');
            generateReportBtn.classList.replace('hover:bg-gray-400', 'hover:bg-blue-700');
            document.getElementById('preview-footer-info').classList.add('hidden'); 
        }
    });
    
    durationRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const isMultiDay = e.target.value === 'pelbagai-hari';
            singleDateContainer.classList.toggle('hidden', isMultiDay);
            multiDateContainer.classList.toggle('hidden', !isMultiDay);
            updateHeaderInfo();
        });
    });

    pickSingleDateBtn.addEventListener('click', () => {
        try { document.getElementById('report-date').showPicker(); } catch (e) { console.error(e); }
    });
    pickStartDateBtn.addEventListener('click', () => {
        try { document.getElementById('report-date-start').showPicker(); } catch (e) { console.error(e); }
    });
    pickEndDateBtn.addEventListener('click', () => {
        try { document.getElementById('report-date-end').showPicker(); } catch (e) { console.error(e); }
    });

    const addAttendee = () => {
        attendeeCount++;
        const newAttendee = document.createElement('div');
        newAttendee.className = 'attendee-group flex items-center space-x-2';
        newAttendee.innerHTML = `
            <input type="text" placeholder="Nama Kehadiran ${attendeeCount}" class="attendee-name mt-1 block w-1/2 px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 dark:placeholder-gray-400">
            <input type="text" placeholder="Jawatan" class="attendee-position mt-1 block w-1/2 px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 dark:placeholder-gray-400">
        `;
        kehadiranList.appendChild(newAttendee);
    };
    addAttendeeBtn.addEventListener('click', addAttendee);
    addAttendee(); 
    
    function updateImageLayout() {
        imageCollage.innerHTML = '';

        // NEW: Add/remove class based on image count for special layouts
        imageCollage.classList.remove('layout-two-images');
        if (galleryItems.length === 2) {
            imageCollage.classList.add('layout-two-images');
        }

        if (galleryItems.length > 0) {
            galleryItems.forEach(item => {
                const wrapper = document.createElement('div');
                wrapper.className = 'image-wrapper';
                wrapper.innerHTML = `<img src="${item.url}" alt="Gambar Laporan" onerror="this.onerror=null; this.src='https://placehold.co/400x300/EFEFEF/333?text=Ralat+Imej';">`;
                imageCollage.appendChild(wrapper);
            });
            initializeGallerySortable(); // Initialize or re-initialize sortable
        } else {
            const placeholderWrapper = document.createElement('div');
            placeholderWrapper.className = 'image-wrapper';
            placeholderWrapper.innerHTML = `<img src="https://placehold.co/600x400/EFEFEF/333?text=Galeri+Imej" alt="Tiada Imej">`;
            imageCollage.appendChild(placeholderWrapper);
            if(gallerySortable) gallerySortable.destroy();
        }
    }
    
    const handleSingleImageUpload = (e) => {
        const file = e.target.files[0];
        const imgId = e.target.dataset.imgId;
        const filenameSpan = document.getElementById(`filename-${imgId}`);

        if (!file) return;

        fileObjects.mainLogo = file;

        const reader = new FileReader();
        reader.onload = (event) => {
            if (imgId === 'main-logo') {
                document.getElementById('main-logo-img').src = event.target.result;
            }
        };
        reader.readAsDataURL(file);
        if(filenameSpan) {
            filenameSpan.textContent = file.name;
            filenameSpan.classList.remove('text-gray-500', 'dark:text-gray-400');
            filenameSpan.classList.add('text-green-600', 'dark:text-green-400');
        }
    };

    const handleGalleryUpload = (e) => {
        const files = e.target.files;
        const filenamesDiv = document.getElementById('gallery-filenames');
        const suggestionEl = document.getElementById('gallery-suggestion');
        
        galleryItems = [];
        
        if (!files || files.length === 0) {
            filenamesDiv.textContent = '';
            suggestionEl.classList.add('hidden');
            updateImageLayout();
            return;
        }

        const filesToProcess = Array.from(files).slice(0, 11);
        let filenames = filesToProcess.map(f => f.name);
        filenamesDiv.textContent = `${filesToProcess.length} fail dipilih: ${filenames.join(', ')}`;
        
        if (filesToProcess.length > 0 && filesToProcess.length < 3) {
            suggestionEl.textContent = `Untuk susun atur galeri yang terbaik, sila muat naik sekurang-kurangnya 3 gambar.`;
            suggestionEl.classList.remove('hidden');
        } else {
            suggestionEl.classList.add('hidden');
        }

        let processedCount = 0;
        const totalFiles = filesToProcess.length;

        if (totalFiles === 0) {
            updateImageLayout();
            return;
        }

        filesToProcess.forEach((file) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                galleryItems.push({
                    file: file,
                    url: event.target.result
                });
                processedCount++;
                if (processedCount === totalFiles) {
                    updateImageLayout();
                }
            };
            reader.readAsDataURL(file);
        });
    };

    document.getElementById('upload-main-logo-img').addEventListener('change', handleSingleImageUpload);
    galleryUploadInput.addEventListener('change', handleGalleryUpload);
    
    reporterPhotoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        const photoEl = document.getElementById('pelapor-img');
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                photoEl.src = event.target.result;
                photoEl.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        } else {
            photoEl.src = 'https://placehold.co/60x60/EFEFEF/333?text=FOTO';
            photoEl.classList.add('hidden');
        }
    });
    
    // --- ACTION BUTTONS ---
    const validateAndShake = (element) => {
        if (!element.value.trim()) {
            element.classList.add('input-shake');
            setTimeout(() => element.classList.remove('input-shake'), 500);
            return false;
        }
        return true;
    };

    generateReportBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        
        const isTitleValid = validateAndShake(document.getElementById('sub-tajuk'));
        const isNameValid = validateAndShake(reporterNameInput);
        const isPositionValid = validateAndShake(reporterPositionInput);
        const isOrgValid = validateAndShake(reporterOrgInput);

        if (!isTitleValid || !isNameValid || !isPositionValid || !isOrgValid) {
             showNotification('Sila lengkapkan Tajuk Laporan dan semua butiran di bahagian "Disediakan Oleh".');
             return;
        }
        
        try {
            // Record the generation event
            await addDoc(collection(db, "myopr-generations"), {
                createdAt: serverTimestamp()
            });
        } catch (error) {
            console.error("Error recording generation event:", error);
            // Non-critical error, so we don't stop the user.
        }

        // Update footer info (QR code without serial number)
        document.getElementById('preview-serial-number').textContent = `Dijana oleh myOPR PPD Miri`;
        document.getElementById('preview-qr-code').src = `https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=https://myopr-6662e.web.app/`;
        document.getElementById('preview-footer-info').classList.remove('hidden');

        actionButtonsContainer.classList.remove('hidden');
        showNotification('Laporan sedia untuk dimuat turun.', false);
        
        // Disable the button to prevent re-generation
        generateReportBtn.disabled = true;
        generateReportBtn.innerHTML = '<i class="fas fa-check-circle mr-2"></i>Maklum Telah Dijana';
        generateReportBtn.classList.replace('bg-blue-600', 'bg-gray-400');
        generateReportBtn.classList.replace('hover:bg-blue-700', 'hover:bg-gray-400');
    });


    printButton.addEventListener('click', (e) => { e.preventDefault(); window.print(); });

    const captureReport = (actionCallback, format) => {
        const reportPreview = document.getElementById('laporan-preview');
        const reportTitle = (document.getElementById('sub-tajuk').value || 'laporan').replace(/ /g, '_');

        const originalScale = reportPreview.style.transform;
        reportPreview.style.transform = 'scale(1)';
        
        showNotification(`Menjana ${format.toUpperCase()}... sila tunggu`, false);

        html2canvas(reportPreview, { scale: 2, useCORS: true, allowTaint: true })
        .then(canvas => {
            reportPreview.style.transform = originalScale; // Revert scale
            actionCallback(canvas, reportTitle);
        }).catch(err => {
             reportPreview.style.transform = originalScale; // Revert scale on error
             showNotification(`Gagal menjana ${format.toUpperCase()}. Sila cuba lagi.`);
             console.error(`${format.toUpperCase()} generation failed:`, err);
        });
    };

    const downloadImage = (canvas, title, format) => {
        const mimeType = `image/${format}`;
        const link = document.createElement('a');
        link.href = canvas.toDataURL(mimeType, 1.0);
        link.download = `${title}.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const downloadPdf = (canvas, title) => {
        const { jsPDF } = window.jspdf;
        const imgData = canvas.toDataURL('image/png'); // PDF generation uses PNG data
        const pdf = new jsPDF('p', 'mm', 'a4');
        pdf.addImage(imgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());
        pdf.save(`${title}.pdf`);
    };

    pdfButton.addEventListener('click', (e) => {
        e.preventDefault();
        captureReport(downloadPdf, 'pdf');
    });

    pngButton.addEventListener('click', (e) => {
         e.preventDefault();
         captureReport((canvas, title) => downloadImage(canvas, title, 'png'), 'png');
    });

    jpegButton.addEventListener('click', (e) => {
         e.preventDefault();
         captureReport((canvas, title) => downloadImage(canvas, title, 'jpeg'), 'jpeg');
    });

    telegramButton.addEventListener('click', (e) => {
        e.preventDefault();
        const reportTitle = document.getElementById('sub-tajuk').value || 'Laporan OPR';
        window.open(`https://t.me/share/url?url=&text=${encodeURIComponent(`Sila lihat ${reportTitle}`)}`, '_blank');
    });

    whatsappButton.addEventListener('click', (e) => {
        e.preventDefault();
         const reportTitle = document.getElementById('sub-tajuk').value || 'Laporan OPR';
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`Sila lihat ${reportTitle}`)}`, '_blank');
    });
    
    // --- AI ---
    const readFileAsBase64 = (file) => {
        return new Promise((resolve, reject) => {
            if (!file) {
                return resolve(null);
            }
            const reader = new FileReader();
            reader.onload = () => {
                const base64String = reader.result.split(',')[1];
                resolve({ base64: base64String, mimeType: file.type });
            };
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(file);
        });
    };

    const callGeminiAPI = async (prompt, imageData = null) => {
        loadingOverlay.classList.remove('hidden');
        
        // The ideal way is to call your own backend endpoint that hides the API key.
        // const backendUrl = 'https://your-backend-service.com/generateWithGemini';
        // For demonstration, we still use the direct call but it's not secure for production.
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
        
        const parts = [{ text: prompt }];
        if (imageData && imageData.base64) {
            parts.push({
                inlineData: {
                    mimeType: imageData.mimeType,
                    data: imageData.base64
                }
            });
        }

        const payload = { contents: [{ parts }] };
        
        try {
            // Exponential backoff for retries
            for (let i = 0, delay = 1000; i < 5; i++, delay *= 2) {
                const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                if (response.ok) {
                    const result = await response.json();
                    return result.candidates?.[0]?.content?.parts?.[0]?.text || '';
                }
                if (response.status === 429 || response.status >= 500) {
                    console.log(`API request failed with status ${response.status}. Retrying in ${delay/1000}s...`);
                    await new Promise(res => setTimeout(res, delay));
                } else {
                    throw new Error(`API returned status ${response.status}: ${await response.text()}`);
                }
            }
            showNotification('Permintaan AI gagal selepas beberapa cubaan.');
            throw new Error('API request failed after multiple retries.');
        } catch (error) {
             console.error("API call failed:", error);
             showNotification("Bantuan AI gagal. Sila cuba lagi.");
             return null;
        } finally {
            loadingOverlay.classList.add('hidden');
        }
    };

    globalAiBtn.addEventListener('click', async () => {
        const reportTitle = document.getElementById('sub-tajuk').value.trim();
        if (reportTitle === '') {
            showNotification('Sila masukkan Tajuk terlebih dahulu untuk memberi konteks kepada AI.');
            validateAndShake(document.getElementById('sub-tajuk'));
            return;
        }

        const galleryImageFile = galleryItems.length > 0 ? galleryItems[0].file : null;
        let imageData = null;

        if (galleryImageFile) {
            try {
                imageData = await readFileAsBase64(galleryImageFile);
                showNotification('Menggunakan imej pertama dari galeri untuk konteks AI.', false);
            } catch (error) {
                showNotification('Gagal membaca fail imej untuk AI.');
                console.error("Error reading gallery image for AI:", error);
                return;
            }
        }
        
        // --- ENHANCED PROMPT ENGINEERING ---

        // **[Persona]**
        const persona = "Anda ialah seorang pembantu penulisan laporan maya yang sangat cekap, pakar dalam menyediakan draf untuk penjawat awam dan warga pendidik di Malaysia.";

        // **[Context]**
        const context = `Pengguna sedang menyediakan Laporan Satu Halaman (OPR) untuk satu program atau aktiviti bertajuk "${reportTitle}". ${imageData ? "Satu imej turut disediakan untuk memberi konteks visual tambahan." : ""}`;

        // **[Instructions]**
        const instructions = `Tugas anda adalah untuk menjana draf kandungan bagi empat bahagian utama laporan: OBJEKTIF, PENGISIAN, IMPAK, dan REFLEKSI.
1.  Untuk SETIAP bahagian, berikan DUA (2) isi penting yang berbeza.
2.  Setiap isi mestilah dalam bentuk ayat yang lengkap, padat, dan profesional.
3.  Analisis tajuk laporan (dan imej jika ada) untuk memastikan isi yang dijanakan adalah relevan dan spesifik dengan konteks program.
4.  Gunakan Bahasa Melayu rasmi dan elakkan bahasa pasar.`;

        // **[Constraints & Output Format]**
        const constraints = `Batasan:
-   Setiap isi penting MESTILAH kurang daripada 15 patah perkataan.
-   Jawapan anda MESTI HANYA mengandungi teks yang dijanakan. JANGAN sertakan sebarang mukadimah, penerangan, atau ayat penutup.
-   Patuhi format output di bawah dengan TEPAT. Setiap isi mesti berada pada baris baharu dan dimulakan dengan tanda sempang (-).

Format Output WAJIB Diikuti:
[OBJEKTIF]
- Isi pertama objektif di sini.
- Isi kedua objektif di sini.
[PENGISIAN]
- Isi pertama pengisian di sini.
- Isi kedua pengisian di sini.
[IMPAK]
- Isi pertama impak di sini.
- Isi kedua impak di sini.
[REFLEKSI]
- Isi pertama refleksi di sini.
- Isi kedua refleksi di sini.`;
        
        const prompt = `${persona}\n\n${context}\n\n${instructions}\n\n${constraints}`;

        const result = await callGeminiAPI(prompt, imageData);
        if (result) {
            // Use more robust regex to handle various spacings and newlines
            const objektifMatch = result.match(/\[OBJEKTIF\]\s*([\s\S]*?)(?=\s*\[PENGISIAN\]|\s*\[IMPAK\]|\s*\[REFLEKSI\]|$)/i);
            const pengisianMatch = result.match(/\[PENGISIAN\]\s*([\s\S]*?)(?=\s*\[IMPAK\]|\s*\[REFLEKSI\]|\s*\[OBJEKTIF\]|$)/i);
            const impakMatch = result.match(/\[IMPAK\]\s*([\s\S]*?)(?=\s*\[REFLEKSI\]|\s*\[OBJEKTIF\]|\s*\[PENGISIAN\]|$)/i);
            const refleksiMatch = result.match(/\[REFLEKSI\]\s*([\s\S]*?)(?=\s*\[OBJEKTIF\]|\s*\[PENGISIAN\]|\s*\[IMPAK\]|$)/i);
            
            const dispatchInputEvent = (element, value) => {
                if (element && value) {
                    // Clean the output: remove list markers (like '-' or '*') and trim whitespace from each line.
                    const cleanedValue = value
                        .split('\n')
                        .map(line => line.trim().replace(/^[*-]\s*/, '').trim())
                        .filter(line => line.length > 0)
                        .join('\n');
                    element.value = cleanedValue;
                    // Dispatch event to trigger the live preview update
                    element.dispatchEvent(new Event('input', { bubbles: true }));
                }
            };

            dispatchInputEvent(document.getElementById('objektif'), objektifMatch ? objektifMatch[1] : '');
            dispatchInputEvent(document.getElementById('pengisian'), pengisianMatch ? pengisianMatch[1] : '');
            dispatchInputEvent(document.getElementById('impak'), impakMatch ? impakMatch[1] : '');
            dispatchInputEvent(document.getElementById('refleksi'), refleksiMatch ? refleksiMatch[1] : '');
        }
    });
    
    // --- Layout Changer ---
    const applyLayout = (layoutValue) => {
        if (layoutValue === 'image-left') {
            // Reverse the order of columns
            previewMainFlexContainer.classList.add('flex-row-reverse');
            
            // Adjust text column styles for right side
            previewTextColumn.classList.remove('pr-4', 'sm:pr-6', 'border-r-2');
            previewTextColumn.classList.add('pl-4', 'sm:pl-6', 'border-l-2');
            imageArea.classList.remove('rounded-r-lg', 'border-l-2');
            imageArea.classList.add('rounded-l-lg');

        } else { // Default: text-left
            // Set to default order
            previewMainFlexContainer.classList.remove('flex-row-reverse');

            // Adjust text column styles for left side
            previewTextColumn.classList.remove('pl-4', 'sm:pl-6', 'border-l-2');
            previewTextColumn.classList.add('pr-4', 'sm:pr-6', 'border-r-2');
            imageArea.classList.remove('rounded-l-lg');
            imageArea.classList.add('rounded-r-lg');
        }
    };

    const applyGalleryLayout = (sizeValue) => {
        const textColumn = document.getElementById('preview-text-column');
        const imageArea = document.getElementById('image-area');

        const widthClasses = ['w-3/5', 'w-2/5', 'w-1/2'];
        textColumn.classList.remove(...widthClasses);
        imageArea.classList.remove(...widthClasses);

        switch (sizeValue) {
            case 'balanced':
                textColumn.classList.add('w-1/2');
                imageArea.classList.add('w-1/2');
                break;
            case 'image-large':
                textColumn.classList.add('w-2/5');
                imageArea.classList.add('w-3/5');
                break;
            case 'text-large':
            default:
                textColumn.classList.add('w-3/5');
                imageArea.classList.add('w-2/5');
                break;
        }
    };

    layoutRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            applyLayout(e.target.value);
        });
    });

    gallerySizeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            applyGalleryLayout(e.target.value);
        });
    });

    // --- THEME TOGGLE ---
    const applyTheme = (theme) => {
        if (theme === 'dark') {
            htmlEl.classList.add('dark');
            themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            htmlEl.classList.remove('dark');
            themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
        }
        applyBackground(); // Re-apply background overlay color on theme change
    };

    const toggleTheme = () => {
        const currentTheme = localStorage.getItem('theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', newTheme);
        applyTheme(newTheme);
    };

    themeToggleBtn.addEventListener('click', toggleTheme);

    // --- Advanced Settings Logic ---
    advancedSettingsToggle.addEventListener('click', () => {
        advancedSettingsContent.classList.toggle('hidden');
        advancedSettingsIcon.classList.toggle('rotate-180');
    });

    const handleLogoVisibility = () => {
        const isChecked = toggleMainLogoCb.checked;
        document.getElementById('main-logo-img').style.display = isChecked ? '' : 'none';
        logoUploadContainer.style.display = isChecked ? '' : 'none';
    };
    toggleMainLogoCb.addEventListener('change', handleLogoVisibility);
    

    const applyBackground = () => {
        const selectedType = document.querySelector('input[name="background-type"]:checked').value;
        
        // Reset styles first
        laporanPreviewEl.style.backgroundImage = 'none';
        laporanPreviewEl.style.backgroundColor = '#ffffff'; // default white
        previewContentWrapper.style.backgroundColor = 'transparent';
        previewContentWrapper.classList.remove('backdrop-blur-sm');

        if (selectedType === 'image' && backgroundImageUrl) {
            laporanPreviewEl.style.backgroundImage = `url(${backgroundImageUrl})`;
            laporanPreviewEl.style.backgroundSize = 'cover';
            laporanPreviewEl.style.backgroundPosition = 'center';

            const isDarkMode = htmlEl.classList.contains('dark');
            const overlayColor = isDarkMode ? 'rgba(17, 24, 39, 0.85)' : 'rgba(255, 255, 255, 0.85)';
            previewContentWrapper.style.backgroundColor = overlayColor;
            previewContentWrapper.classList.add('backdrop-blur-sm');

        } else if (selectedType === 'color' && backgroundColor) {
            laporanPreviewEl.style.backgroundColor = backgroundColor;
        }
    };

    backgroundTypeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const type = e.target.value;
            backgroundUploadContainer.classList.toggle('hidden', type !== 'image');
            backgroundColorContainer.classList.toggle('hidden', type !== 'color');
            
            if (type === 'none') {
                backgroundImageUrl = null;
                backgroundColor = null;
                uploadBackgroundImg.value = '';
                fileObjects.background = null;
                document.getElementById('filename-background').textContent = 'Tiada fail';
                Array.from(colorPalette.children).forEach(child => child.classList.remove('border-blue-500'));
            }
            applyBackground();
        });
    });
    
    const handleBackgroundImageUpload = (e) => {
        const file = e.target.files[0];
        const filenameSpan = document.getElementById('filename-background');
        if (!file) {
             backgroundImageUrl = null;
             fileObjects.background = null;
             applyBackground();
             filenameSpan.textContent = 'Tiada fail';
             return;
        }
        fileObjects.background = file;
        const reader = new FileReader();
        reader.onload = (event) => {
            backgroundImageUrl = event.target.result;
            backgroundColor = null; // Unset color when image is picked
            applyBackground();
            filenameSpan.textContent = file.name;
            Array.from(colorPalette.children).forEach(child => child.classList.remove('border-blue-500'));
        };
        reader.readAsDataURL(file);
    };
    uploadBackgroundImg.addEventListener('change', handleBackgroundImageUpload);

    const colors = ['#ffffff', '#f3f4f6', '#fee2e2', '#ffedd5', '#fef3c7', '#dcfce7', '#d1fae5', '#ccfbf1', '#cffafe', '#e0f2fe', '#e0e7ff', '#e5e7eb', '#d1d5db', '#9ca3af', '#6b7280', '#1f2937'];
    colors.forEach(color => {
        const swatch = document.createElement('div');
        swatch.className = 'w-8 h-8 rounded-full cursor-pointer border-2 border-gray-300 dark:border-gray-500 hover:border-blue-500 dark:hover:border-blue-400';
        swatch.style.backgroundColor = color;
        swatch.dataset.color = color;
        colorPalette.appendChild(swatch);
    });

    colorPalette.addEventListener('click', (e) => {
        if (e.target.dataset.color) {
            backgroundColor = e.target.dataset.color;
            backgroundImageUrl = null; // Unset image when color is picked
            uploadBackgroundImg.value = '';
            fileObjects.background = null;
            document.getElementById('filename-background').textContent = 'Tiada fail';
            applyBackground();
            
            // Visual feedback for selected swatch
            Array.from(colorPalette.children).forEach(child => child.classList.remove('border-blue-500', 'dark:border-blue-400'));
            e.target.classList.add('border-blue-500', 'dark:border-blue-400');
        }
    });

    // --- MODAL LOGIC ---
    let confirmCallback = null;

    const showConfirmationModal = (message, onConfirm) => {
        confirmationMessageEl.textContent = message;
        confirmCallback = onConfirm;
        confirmationModal.classList.remove('hidden');
    };

    const hideConfirmationModal = () => {
        confirmationModal.classList.add('hidden');
        confirmCallback = null;
    };

    confirmBtn.addEventListener('click', () => {
        if (typeof confirmCallback === 'function') {
            confirmCallback();
        }
        hideConfirmationModal();
    });

    cancelBtn.addEventListener('click', () => {
        hideConfirmationModal();
    });

    // --- FEEDBACK MODAL LOGIC ---
    openFeedbackModalBtn.addEventListener('click', () => {
        feedbackModal.classList.remove('hidden');
    });
    closeFeedbackModalBtn.addEventListener('click', () => {
        feedbackModal.classList.add('hidden');
    });

    feedbackFeelings.addEventListener('click', (e) => {
        const target = e.target.closest('.feeling-btn');
        if (!target) return;

        // Remove selected class from all buttons
        feedbackFeelings.querySelectorAll('.feeling-btn').forEach(btn => btn.classList.remove('selected'));
        
        // Add selected class to the clicked button
        target.classList.add('selected');
        selectedFeeling = target.dataset.feeling;
    });

    feedbackForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('feedback-name').value.trim();
        const school = document.getElementById('feedback-school').value.trim();
        const comment = document.getElementById('feedback-comment').value.trim();
        
        const versionInfo = document.getElementById('version-info').textContent;
        const versionMatch = versionInfo.match(/Versi\s*([\d.]+)/);
        const version = versionMatch ? versionMatch[1] : 'N/A';

        if (!name || !school || !comment || !selectedFeeling) {
            showNotification('Sila lengkapkan semua medan maklum balas dan pilih perasaan anda.');
            return;
        }

        try {
            const feedbackData = {
                name,
                school,
                comment,
                feeling: selectedFeeling,
                createdAt: serverTimestamp(),
                version: version
            };
            await addDoc(collection(db, "myopr-feedback"), feedbackData);
            showNotification('Terima kasih! Maklum balas anda telah dihantar.', false);
            feedbackForm.reset();
            selectedFeeling = null;
            feedbackFeelings.querySelectorAll('.feeling-btn').forEach(btn => btn.classList.remove('selected'));
        } catch (error) {
            console.error("Error submitting feedback:", error);
            showNotification("Gagal menghantar maklum balas. Sila cuba lagi.");
        }
    });

    const displayFeedback = () => {
        if (!db) return;
        const q = query(collection(db, "myopr-feedback"), orderBy("createdAt", "desc"));
        
        onSnapshot(q, (querySnapshot) => {
            feedbackTableBody.innerHTML = '';
            if (querySnapshot.empty) {
                feedbackTableBody.innerHTML = '<tr><td colspan="3" class="text-center p-4">Tiada maklum balas lagi. Jadilah yang pertama!</td></tr>';
                return;
            }
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                const tr = document.createElement('tr');
                tr.className = "bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600";
                
                const formattedDate = data.createdAt ? data.createdAt.toDate().toLocaleString('ms-MY', {
                    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit'
                }) : 'N/A';

                tr.innerHTML = `
                    <td class="py-3 px-4">
                        <div class="font-semibold text-gray-900 dark:text-white">${data.name} <span class="text-2xl">${data.feeling}</span></div>
                        <div class="text-xs text-gray-500 dark:text-gray-400">${data.school}</div>
                    </td>
                    <td class="py-3 px-4">${data.comment}</td>
                    <td class="py-3 px-4 text-center text-xs whitespace-nowrap">
                        <div>${formattedDate}</div>
                        <div class="text-gray-400 dark:text-gray-500">${data.version ? `v${data.version}`: ''}</div>
                    </td>
                `;
                feedbackTableBody.appendChild(tr);
            });
        });
    };

    // Add event listeners for new location logic
    assignedSchoolRadios.forEach(radio => radio.addEventListener('change', handleLocationSync));
    locationInput.addEventListener('input', handleLocationSync);
    reporterNameInput.addEventListener('input', updateReporterPreview);
    reporterPositionInput.addEventListener('input', updateReporterPreview);
    reporterOrgInput.addEventListener('input', updateReporterPreview);


    // Donation Modal Logic
    openDonationModalBtn.addEventListener('click', () => {
        donationContent.classList.remove('hidden');
        donationThanks.classList.add('hidden');
        donationModal.classList.remove('hidden');
    });
    closeDonationModalBtn.addEventListener('click', () => {
        donationModal.classList.add('hidden');
    });
    donationConfirmBtn.addEventListener('click', () => {
        donationContent.classList.add('hidden');
        donationThanks.classList.remove('hidden');
    });

    // Reset Form Logic
    resetFormBtn.addEventListener('click', () => {
        showConfirmationModal('Anda pasti ingin mengosongkan semua medan borang?', () => {
            form.reset();
            
            const photoEl = document.getElementById('pelapor-img');
            photoEl.src = 'https://placehold.co/60x60/EFEFEF/333?text=FOTO';
            photoEl.classList.add('hidden');

            // Clear dynamic parts not handled by form.reset()
            kehadiranList.innerHTML = '';
            attendeeCount = 0;
            addAttendee(); // Add the first attendee back
            
            // remove all custom sections
            sectionsContainer.querySelectorAll('.custom-section').forEach(el => el.remove());
            addCustomSectionBtn.disabled = false;
            addCustomSectionBtn.classList.remove('opacity-50', 'cursor-not-allowed');

            galleryItems = [];
            fileObjects = { mainLogo: null, background: null, reporterPhoto: null };
            galleryUploadInput.value = '';
            document.getElementById('gallery-filenames').textContent = '';
            
            // Reset file input displays
            document.getElementById('filename-main-logo').textContent = 'Tiada fail';
            document.getElementById('filename-background').textContent = 'Tiada fail';
            
            // Reset advanced settings to default
            document.getElementById('toggle-main-logo-cb').checked = false;
            document.querySelector('input[name="layout-choice"][value="text-left"]').checked = true;
            document.querySelector('input[name="gallery-size-choice"][value="text-large"]').checked = true;
            document.querySelector('input[name="background-type"][value="none"]').checked = true;
            document.getElementById('background-upload-container').classList.add('hidden');
            document.getElementById('background-color-container').classList.add('hidden');
            document.querySelector('input[name="program_duration"][value="sehari"]').checked = true;
            singleDateContainer.classList.remove('hidden');
            multiDateContainer.classList.add('hidden');

            // Reset UI state
            actionButtonsContainer.classList.add('hidden');
            generateReportBtn.disabled = false;
            generateReportBtn.innerHTML = '<i class="fas fa-file-export mr-2"></i>Jana Laporan';
            generateReportBtn.classList.replace('bg-gray-400', 'bg-blue-600');
            generateReportBtn.classList.replace('hover:bg-gray-400', 'hover:bg-blue-700');
            document.getElementById('preview-footer-info').classList.add('hidden');

            // Re-initialize date and preview
            setDefaultDate();
            initializePreview();
            
            showNotification('Borang telah dikosongkan.', false);
        });
    });

    // --- CUSTOM & SORTABLE SECTIONS LOGIC ---
    const updateAddSectionButtonState = () => {
        const count = sectionsContainer.querySelectorAll('.custom-section').length;
        if (count >= 3) {
            addCustomSectionBtn.disabled = true;
            addCustomSectionBtn.classList.add('opacity-50', 'cursor-not-allowed');
        } else {
            addCustomSectionBtn.disabled = false;
            addCustomSectionBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        }
    };

    addCustomSectionBtn.addEventListener('click', () => {
        if (sectionsContainer.querySelectorAll('.custom-section').length >= 3) {
            showNotification('Anda hanya boleh menambah sehingga 3 seksyen tambahan.');
            return;
        }

        const newSectionId = `custom-${Date.now()}`;
        const customSectionsCount = sectionsContainer.querySelectorAll('.custom-section').length;
        const assignedIcon = customSectionIcons[customSectionsCount % customSectionIcons.length];
        
        const availableColors = Object.keys(themeColors).filter(color => !['gray', 'yellow'].includes(color));
        const randomColor = availableColors[customSectionsCount % availableColors.length];


        const newSection = document.createElement('div');
        newSection.className = 'bg-gray-50 p-4 rounded-lg dark:bg-gray-700/50 section-wrapper custom-section';
        newSection.dataset.sectionId = newSectionId;
        newSection.dataset.icon = assignedIcon;
        newSection.dataset.color = randomColor;

        newSection.innerHTML = `
            <div class="flex justify-between items-center mb-2">
                <div class="flex-grow flex items-center">
                     <button type="button" class="change-icon-btn p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">
                        <i class="fas ${assignedIcon} text-gray-500 dark:text-gray-400 w-5 text-center"></i>
                    </button>
                    <input type="text" placeholder="Tajuk Seksyen Baru" class="custom-section-title text-sm font-bold text-gray-700 dark:text-gray-200 bg-transparent focus:outline-none focus:ring-0 border-0 p-0 ml-2 w-full uppercase">
                </div>
                <div>
                    <button type="button" class="remove-custom-section-btn text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-500 text-xs mr-2"><i class="fas fa-trash-alt"></i></button>
                    <span class="drag-handle"><i class="fas fa-grip-vertical"></i></span>
                </div>
            </div>
            <textarea id="${newSectionId}-content" rows="4" class="custom-section-content mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 dark:placeholder-gray-400" placeholder="Masukkan kandungan..."></textarea>
        `;
        
        sectionsContainer.appendChild(newSection);
        updateAddSectionButtonState();
        renderAllSections();
    });

    sectionsContainer.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.remove-custom-section-btn');
        const iconBtn = e.target.closest('.change-icon-btn');

        if (removeBtn) {
            removeBtn.closest('.custom-section').remove();
            updateAddSectionButtonState();
            renderAllSections();
        } else if (iconBtn) {
            currentIconElementToUpdate = iconBtn.querySelector('i');
            iconPickerModal.classList.remove('hidden');
        }
    });

    new Sortable(sectionsContainer, {
        animation: 150,
        handle: '.drag-handle',
        ghostClass: 'sortable-ghost',
        onEnd: function() {
            renderAllSections(); // Re-render preview on drop
        }
    });

    function initializeGallerySortable() {
        if (gallerySortable) {
            gallerySortable.destroy();
        }

        if (galleryItems.length > 1) {
            gallerySortable = new Sortable(imageCollage, {
                animation: 150,
                ghostClass: 'sortable-ghost',
                onEnd: () => {
                    const newSrcOrder = Array.from(imageCollage.querySelectorAll('img')).map(img => img.src);
                    const newGalleryItems = [];
                    const itemMap = new Map(galleryItems.map(item => [item.url, item]));
                    
                    newSrcOrder.forEach(src => {
                        if (itemMap.has(src)) {
                            newGalleryItems.push(itemMap.get(src));
                        }
                    });
                    
                    galleryItems = newGalleryItems;
                    showNotification('Susunan gambar telah dikemaskini. Imej pertama akan digunakan oleh AI.', false);
                }
            });
        }
    }
    
    // --- ICON PICKER LOGIC ---
    function populateIconPicker() {
        iconGrid.innerHTML = '';
        customSectionIcons.forEach(iconClass => {
            const button = document.createElement('button');
            button.className = 'icon-picker-button p-2 text-xl text-gray-600 dark:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700';
            button.dataset.icon = iconClass;
            button.innerHTML = `<i class="fas ${iconClass}"></i>`;
            iconGrid.appendChild(button);
        });
    }
    
    iconGrid.addEventListener('click', (e) => {
        const button = e.target.closest('.icon-picker-button');
        if (button && currentIconElementToUpdate) {
            const newIconClass = button.dataset.icon;
            
            // Remove old icon class, keep 'fas'
            const oldIconClass = Array.from(currentIconElementToUpdate.classList).find(cls => cls.startsWith('fa-'));
            if(oldIconClass) currentIconElementToUpdate.classList.remove(oldIconClass);
            
            // Add new icon class
            currentIconElementToUpdate.classList.add(newIconClass);

            // Update data-icon on parent for persistence
            currentIconElementToUpdate.closest('.section-wrapper').dataset.icon = newIconClass;
            
            iconPickerModal.classList.add('hidden');
            currentIconElementToUpdate = null;
            renderAllSections();
        }
    });
    
    closeIconPickerBtn.addEventListener('click', () => {
         iconPickerModal.classList.add('hidden');
         currentIconElementToUpdate = null;
    });


    // --- Initial Load ---
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        applyTheme(savedTheme);
    }
    populateIconPicker();
    updateVisitCounter();
    listenForGenerationCount();
    displayFeedback();
    initializePreview();
    handleLogoVisibility(); // Set initial state of logo
    handleLocationSync(); // Set initial state for organization field
});
