// Accessorial Cost Email Generator Application Logic

document.addEventListener('DOMContentLoaded', () => {
  // Application State
  let shipments = [];
  let selectedShipmentId = null;
  let groupBy = 'shipper'; // 'shipper' or 'container'

  // Default Template Settings
  let settings = {
    chassis: '3 days free time',
    storage: '3 days free time',
    waiting: '3 hours free from the appointment time',
    subjectFormat: 'Accessorial charges - {CONTAINER} / {SHIPPER}',
    salutation: 'Hello Sir,',
    introText: 'Pls find below additional accessorial cost applicable of this shipment, kindly approve to raise bill'
  };

  // DOM Elements
  const dropzone = document.getElementById('dropzone');
  const csvFileInput = document.getElementById('csvFileInput');
  const fileInfoText = document.getElementById('fileInfoText');
  const btnLoadSample = document.getElementById('btnLoadSample');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearch');
  const filterShipper = document.getElementById('filterShipper');
  const filterContainer = document.getElementById('filterContainer');
  const recordList = document.getElementById('recordList');
  const recordCount = document.getElementById('recordCount');
  const previewContainer = document.getElementById('previewContainer');
  const noSelectionState = document.getElementById('noSelectionState');
  const emailPreviewContent = document.getElementById('emailPreviewContent');
  const rawHtmlTextarea = document.getElementById('rawHtmlTextarea');
  const emailSubjectInput = document.getElementById('emailSubject');

  // Badges
  const badgeShipper = document.getElementById('badgeShipper');
  const badgeContainer = document.getElementById('badgeContainer');
  const badgeHBL = document.getElementById('badgeHBL');

  // Action Buttons
  const btnCopyOutlook = document.getElementById('btnCopyOutlook');
  const btnCopyText = document.getElementById('btnCopyText');
  const btnCopySubject = document.getElementById('btnCopySubject');
  const btnMailto = document.getElementById('btnMailto');
  const groupByShipperBtn = document.getElementById('groupByShipper');
  const groupByContainerBtn = document.getElementById('groupByContainer');

  // Settings Modal Elements
  const btnOpenSettings = document.getElementById('btnOpenSettings');
  const btnCloseSettings = document.getElementById('btnCloseSettings');
  const settingsModal = document.getElementById('settingsModal');
  const btnSaveSettings = document.getElementById('btnSaveSettings');
  const btnResetSettings = document.getElementById('btnResetSettings');

  // Initialize Event Listeners
  initEventListeners();

  function initEventListeners() {
    // File Upload / Drag Drop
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
      if (e.dataTransfer.files.length > 0) {
        handleFileSelect(e.dataTransfer.files[0]);
      }
    });

    csvFileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
      }
    });

    // Sample Data Loader
    btnLoadSample.addEventListener('click', loadSampleData);

    // Search and Filters
    searchInput.addEventListener('input', () => {
      clearSearchBtn.classList.toggle('hidden', searchInput.value === '');
      renderRecordList();
    });

    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      renderRecordList();
    });

    filterShipper.addEventListener('change', renderRecordList);
    filterContainer.addEventListener('change', renderRecordList);

    // Grouping Toggle
    groupByShipperBtn.addEventListener('click', () => {
      groupBy = 'shipper';
      groupByShipperBtn.classList.add('active');
      groupByContainerBtn.classList.remove('active');
      renderRecordList();
    });

    groupByContainerBtn.addEventListener('click', () => {
      groupBy = 'container';
      groupByContainerBtn.classList.add('active');
      groupByShipperBtn.classList.remove('active');
      renderRecordList();
    });

    // Copy Buttons
    btnCopyOutlook.addEventListener('click', copyOutlookEmail);
    btnCopyText.addEventListener('click', copyPlainTextEmail);
    btnCopySubject.addEventListener('click', copySubjectLine);

    // Settings Modal Events
    btnOpenSettings.addEventListener('click', () => {
      document.getElementById('settingChassis').value = settings.chassis;
      document.getElementById('settingStorage').value = settings.storage;
      document.getElementById('settingWaiting').value = settings.waiting;
      document.getElementById('settingSubjectFormat').value = settings.subjectFormat;
      document.getElementById('settingSalutation').value = settings.salutation;
      document.getElementById('settingIntroText').value = settings.introText;
      settingsModal.classList.remove('hidden');
    });

    btnCloseSettings.addEventListener('click', () => {
      settingsModal.classList.add('hidden');
    });

    btnSaveSettings.addEventListener('click', () => {
      settings.chassis = document.getElementById('settingChassis').value.trim();
      settings.storage = document.getElementById('settingStorage').value.trim();
      settings.waiting = document.getElementById('settingWaiting').value.trim();
      settings.subjectFormat = document.getElementById('settingSubjectFormat').value.trim();
      settings.salutation = document.getElementById('settingSalutation').value.trim();
      settings.introText = document.getElementById('settingIntroText').value.trim();
      settingsModal.classList.add('hidden');
      showToast('Settings saved successfully!');
      if (selectedShipmentId) {
        updateEmailPreview();
      }
    });

    btnResetSettings.addEventListener('click', () => {
      settings = {
        chassis: '3 days free time',
        storage: '3 days free time',
        waiting: '3 hours free from the appointment time',
        subjectFormat: 'Accessorial charges - {CONTAINER} / {SHIPPER}',
        salutation: 'Hello Sir,',
        introText: 'Pls find below additional accessorial cost applicable of this shipment, kindly approve to raise bill'
      };
      document.getElementById('settingChassis').value = settings.chassis;
      document.getElementById('settingStorage').value = settings.storage;
      document.getElementById('settingWaiting').value = settings.waiting;
      document.getElementById('settingSubjectFormat').value = settings.subjectFormat;
      document.getElementById('settingSalutation').value = settings.salutation;
      document.getElementById('settingIntroText').value = settings.introText;
      showToast('Settings reset to defaults.');
    });
  }

  // File Handling
  function handleFileSelect(file) {
    if (!file.name.endsWith('.csv')) {
      alert('Please select a valid .csv file.');
      return;
    }
    fileInfoText.textContent = `File: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      complete: (results) => {
        processCSVData(results.data);
      },
      error: (err) => {
        alert('Error parsing CSV file: ' + err.message);
      }
    });
  }

  function loadSampleData() {
    fileInfoText.textContent = 'Loaded: sample_data.csv (Default Dataset)';
    fetch('sample_data.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: 'greedy',
          complete: (results) => {
            processCSVData(results.data);
          }
        });
      })
      .catch(err => {
        alert('Failed to fetch sample_data.csv: ' + err.message);
      });
  }

  // Core Data Processing Engine with Multi-Row Inheritance
  function processCSVData(data) {
    shipments = [];
    let currentContainer = null;
    let recordIndex = 1;

    data.forEach(row => {
      // Clean and extract row values
      const containerNo = getFieldValue(row, ['Container no', 'Container', 'Container No']);
      const shipper = getFieldValue(row, ['Shipper', 'SHIPPER']);
      const hbl = getFieldValue(row, ['HBL', 'Hbl']);

      // If this row specifies a new Container, update container-level state
      if (containerNo) {
        currentContainer = {
          billNo: getFieldValue(row, ['Bill no', 'Bill No']),
          date: getFieldValue(row, ['Date']),
          containerNo: containerNo,
          mbl: getFieldValue(row, ['MBL']),
          waiting: cleanCurrency(getFieldValue(row, ['Waiting time ', 'Waiting time', 'Waiting'])),
          chassis: cleanCurrency(getFieldValue(row, ['Chasis', 'Chassis'])),
          storage: cleanCurrency(getFieldValue(row, ['Storage'])),
          linerDetention: cleanCurrency(getFieldValue(row, ['Liner Detention', 'Detention'])),
          toll: cleanCurrency(getFieldValue(row, ['Toll'])),
          additional: cleanCurrency(getFieldValue(row, ['Additional'])),
          totalCharges: cleanCurrency(getFieldValue(row, ['Total charges', 'Total Charges', 'Total'])),
          totalCbm: getFieldValue(row, ['Total Cbm', 'Total CBM']),
          perCbmCharge: cleanCurrency(getFieldValue(row, ['Per cbm charge', 'Per CBM Charge'])),
          ata: getFieldValue(row, ['ATA', 'Vessel arrival']),
          podScheduled: getFieldValue(row, ['POD SCHEDULED', 'POD Scheduled', 'Appointment date'])
        };
      }

      // If shipper or HBL is present on this row, construct a shipment allocation record
      if (shipper || hbl) {
        if (!currentContainer) {
          // Fallback if row appears before a container header row
          currentContainer = {
            billNo: '', date: '', containerNo: 'UNKNOWN', mbl: '',
            waiting: '$0', chassis: '$0', storage: '$0', linerDetention: '$0',
            toll: '$0', additional: '$0', totalCharges: '$0', totalCbm: '0',
            perCbmCharge: '$0', ata: '', podScheduled: ''
          };
        }

        const cbm = getFieldValue(row, ['CBM', 'Cbm']);
        const payable = cleanCurrency(getFieldValue(row, ['Payable ', 'Payable', 'Total Additional Charge']));

        shipments.push({
          id: `ship_${recordIndex++}`,
          // Container attributes (inherited)
          containerNo: currentContainer.containerNo,
          waiting: currentContainer.waiting,
          chassis: currentContainer.chassis,
          storage: currentContainer.storage,
          linerDetention: currentContainer.linerDetention,
          toll: currentContainer.toll,
          additional: currentContainer.additional,
          totalCharges: currentContainer.totalCharges,
          totalCbm: currentContainer.totalCbm || cbm,
          perCbmCharge: currentContainer.perCbmCharge,
          ata: getFieldValue(row, ['ATA']) || currentContainer.ata,
          podScheduled: getFieldValue(row, ['POD SCHEDULED', 'POD Scheduled']) || currentContainer.podScheduled,

          // Shipper attributes
          shipper: shipper || 'Console',
          hbl: hbl || 'Console',
          cbm: cbm,
          payable: payable,
          fbaId: getFieldValue(row, ['FBA ID', 'FBA']),
          remarks: getFieldValue(row, ['Remarks']),
          billNo: getFieldValue(row, ['Bill no']) || currentContainer.billNo
        });
      }
    });

    populateDropdownFilters();
    renderRecordList();

    // Auto-select first shipment if available
    if (shipments.length > 0) {
      selectShipment(shipments[0].id);
    } else {
      clearSelection();
    }
  }

  // Utility to search multiple potential field aliases in PapaParse row object
  function getFieldValue(row, fieldAliases) {
    for (let alias of fieldAliases) {
      if (row[alias] !== undefined && row[alias] !== null && row[alias].trim() !== '') {
        return row[alias].trim();
      }
    }
    return '';
  }

  // Clean currency formatting e.g. "$142.5 " -> "$142.5", "210" -> "$210"
  function cleanCurrency(val) {
    if (!val || val === '-' || val === '$0.0') return '$0';
    let cleaned = val.replace(/[\,\s]/g, '').trim();
    if (!cleaned.startsWith('$')) {
      if (!isNaN(cleaned) && cleaned !== '') {
        cleaned = '$' + cleaned;
      }
    }
    return cleaned || '$0';
  }

  // Format Dates e.g., "2-Mar-26" -> "2 March", "30-Sep-25" -> "30 September"
  function formatDateString(dateStr) {
    if (!dateStr) return 'N/A';
    const monthNames = {
      jan: 'January', feb: 'February', mar: 'March', apr: 'April',
      may: 'May', jun: 'June', jul: 'July', aug: 'August',
      sep: 'September', oct: 'October', nov: 'November', dec: 'December'
    };

    // Match patterns like "2-Mar-26", "02-Mar", "30-Sep-2025", "2 March"
    const parts = dateStr.split(/[-/\s]+/);
    if (parts.length >= 2) {
      const day = parts[0];
      const monthRaw = parts[1].toLowerCase().substring(0, 3);
      if (monthNames[monthRaw]) {
        return `${day} ${monthNames[monthRaw]}`;
      }
    }
    return dateStr;
  }

  // Dropdown options populator
  function populateDropdownFilters() {
    const shippers = [...new Set(shipments.map(s => s.shipper))].sort();
    const containers = [...new Set(shipments.map(s => s.containerNo))].sort();

    filterShipper.innerHTML = '<option value="">All Shippers</option>' + 
      shippers.map(s => `<option value="${s}">${s}</option>`).join('');

    filterContainer.innerHTML = '<option value="">All Containers</option>' + 
      containers.map(c => `<option value="${c}">${c}</option>`).join('');
  }

  // Render Record List on Left Sidebar
  function renderRecordList() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedShipper = filterShipper.value;
    const selectedContainer = filterContainer.value;

    const filtered = shipments.filter(s => {
      const matchesSearch = s.shipper.toLowerCase().includes(searchTerm) ||
                            s.containerNo.toLowerCase().includes(searchTerm) ||
                            s.hbl.toLowerCase().includes(searchTerm);
      const matchesShipper = !selectedShipper || s.shipper === selectedShipper;
      const matchesContainer = !selectedContainer || s.containerNo === selectedContainer;

      return matchesSearch && matchesShipper && matchesContainer;
    });

    recordCount.textContent = filtered.length;

    if (filtered.length === 0) {
      recordList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-magnifying-glass"></i>
          <p>No shipments match your current filter.</p>
        </div>`;
      return;
    }

    recordList.innerHTML = filtered.map(s => `
      <div class="record-card ${s.id === selectedShipmentId ? 'active' : ''}" data-id="${s.id}">
        <div class="card-top">
          <span class="shipper-title" title="${s.shipper}">${s.shipper}</span>
          <span class="payable-badge">${s.payable}</span>
        </div>
        <div class="card-mid">
          <span><i class="fa-solid fa-box"></i> ${s.containerNo}</span>
          <span><i class="fa-solid fa-file-invoice"></i> ${s.hbl}</span>
        </div>
        <div class="card-bottom">
          <span>CBM: ${s.cbm}</span>
          <span>Total Cont.: ${s.totalCharges}</span>
        </div>
      </div>
    `).join('');

    // Attach click listeners to cards
    document.querySelectorAll('.record-card').forEach(card => {
      card.addEventListener('click', () => {
        selectShipment(card.getAttribute('data-id'));
      });
    });
  }

  // Select Shipment and Update UI
  function selectShipment(id) {
    selectedShipmentId = id;
    renderRecordList(); // Updates active card state
    updateEmailPreview();
  }

  function clearSelection() {
    selectedShipmentId = null;
    previewContainer.classList.add('hidden');
    noSelectionState.classList.remove('hidden');
  }

  // Update Email Preview & Raw HTML
  function updateEmailPreview() {
    const shipment = shipments.find(s => s.id === selectedShipmentId);
    if (!shipment) return;

    previewContainer.classList.remove('hidden');
    noSelectionState.classList.add('hidden');

    // Update Header Badges
    badgeShipper.textContent = shipment.shipper;
    badgeContainer.textContent = `Cont: ${shipment.containerNo}`;
    badgeHBL.textContent = `HBL: ${shipment.hbl}`;

    // Subject Line
    const subject = settings.subjectFormat
      .replace('{CONTAINER}', shipment.containerNo)
      .replace('{SHIPPER}', shipment.shipper)
      .replace('{HBL}', shipment.hbl)
      .replace('{BILL_NO}', shipment.billNo);

    emailSubjectInput.value = subject;

    // Mailto link
    btnMailto.href = `mailto:?subject=${encodeURIComponent(subject)}`;

    // Build Email HTML & Plaintext
    const emailHtml = generateEmailHTML(shipment);
    const plainText = generateEmailPlainText(shipment);

    emailPreviewContent.innerHTML = emailHtml;
    rawHtmlTextarea.value = emailHtml;
  }

  // Generate Email HTML string with inline CSS for Outlook compatibility
  function generateEmailHTML(s) {
    const vesselArrival = formatDateString(s.ata);
    const appointmentDate = formatDateString(s.podScheduled);

    return `
<div style="font-family: Calibri, Arial, sans-serif; font-size: 14px; color: #1f2937; line-height: 1.6; max-width: 750px;">
  <p style="margin-bottom: 12px;">${settings.salutation}</p>
  <p style="margin-bottom: 16px;">${settings.introText}</p>
  
  <!-- Table 1: Shipper Allocation Summary -->
  <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%; border: 1px solid #d1d5db; font-size: 13px; font-family: Calibri, Arial, sans-serif; margin-bottom: 16px;">
    <thead>
      <tr style="background-color: #f3f4f6; color: #111827; text-align: left;">
        <th style="padding: 8px 12px; border: 1px solid #d1d5db;">Container</th>
        <th style="padding: 8px 12px; border: 1px solid #d1d5db;">Shipper</th>
        <th style="padding: 8px 12px; border: 1px solid #d1d5db;">HBL</th>
        <th style="padding: 8px 12px; border: 1px solid #d1d5db;">CBM</th>
        <th style="padding: 8px 12px; border: 1px solid #d1d5db;">Total Additional Charge</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="padding: 8px 12px; border: 1px solid #d1d5db;">${s.containerNo}</td>
        <td style="padding: 8px 12px; border: 1px solid #d1d5db;">${s.shipper}</td>
        <td style="padding: 8px 12px; border: 1px solid #d1d5db;">${s.hbl}</td>
        <td style="padding: 8px 12px; border: 1px solid #d1d5db;">${s.cbm}</td>
        <td style="padding: 8px 12px; border: 1px solid #d1d5db; font-weight: bold; background-color: #ffff00; color: #000000;">${s.payable}</td>
      </tr>
    </tbody>
  </table>

  <!-- Schedule Dates -->
  <p style="margin: 4px 0;"><strong>Vessel arrival:</strong> ${vesselArrival}</p>
  <p style="margin: 4px 0 16px 0;"><strong>Appointment date:</strong> ${appointmentDate}</p>

  <!-- Proportionate Division Explanations -->
  <p style="margin-bottom: 6px;">The additional costs are being divided proportionately:</p>
  <ul style="margin-top: 0; margin-bottom: 16px; padding-left: 24px;">
    <li style="margin-bottom: 3px;"><strong>Chassis:</strong> ${settings.chassis}</li>
    <li style="margin-bottom: 3px;"><strong>Storage:</strong> ${settings.storage}</li>
    <li style="margin-bottom: 3px;"><strong>Waiting time:</strong> ${settings.waiting}</li>
  </ul>

  <!-- Table 2: Container Console Breakdown -->
  <table border="1" cellpadding="6" cellspacing="0" style="border-collapse: collapse; width: 100%; border: 1px solid #d1d5db; font-size: 12px; font-family: Calibri, Arial, sans-serif;">
    <thead>
      <tr style="background-color: #f3f4f6; color: #111827; text-align: left;">
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">Container</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">Shipper</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">HBL</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">CBM/Container</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">Waiting</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">Chassis</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">Storage</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">Liner Detention</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">Toll</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">Total</th>
        <th style="padding: 6px 8px; border: 1px solid #d1d5db;">Per CBM</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">${s.containerNo}</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">Console</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">Console</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">${s.totalCbm}</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">${s.waiting}</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">${s.chassis}</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">${s.storage}</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">${s.linerDetention}</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">${s.toll}</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db; font-weight: bold;">${s.totalCharges}</td>
        <td style="padding: 6px 8px; border: 1px solid #d1d5db;">${s.perCbmCharge}</td>
      </tr>
    </tbody>
  </table>
</div>`;
  }

  // Generate Plain Text Fallback
  function generateEmailPlainText(s) {
    const vesselArrival = formatDateString(s.ata);
    const appointmentDate = formatDateString(s.podScheduled);

    return `${settings.salutation}

${settings.introText}

Container\tShipper\tHBL\tCBM\tTotal Additional Charge
${s.containerNo}\t${s.shipper}\t${s.hbl}\t${s.cbm}\t${s.payable}

Vessel arrival: ${vesselArrival}
Appointment date: ${appointmentDate}

The additional costs are being divided proportionately:
• Chassis: ${settings.chassis}
• Storage: ${settings.storage}
• Waiting time: ${settings.waiting}

Container\tShipper\tHBL\tCBM/Container\tWaiting\tChassis\tStorage\tLiner Detention\tToll\tTotal\tPer CBM
${s.containerNo}\tConsole\tConsole\t${s.totalCbm}\t${s.waiting}\t${s.chassis}\t${s.storage}\t${s.linerDetention}\t${s.toll}\t${s.totalCharges}\t${s.perCbmCharge}
`;
  }

  // Clipboard Operations
  async function copyOutlookEmail() {
    const shipment = shipments.find(s => s.id === selectedShipmentId);
    if (!shipment) return;

    const htmlContent = generateEmailHTML(shipment);
    const textContent = generateEmailPlainText(shipment);

    try {
      if (navigator.clipboard && window.ClipboardItem) {
        const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
        const textBlob = new Blob([textContent], { type: 'text/plain' });
        const clipboardItem = new ClipboardItem({
          'text/html': htmlBlob,
          'text/plain': textBlob
        });
        await navigator.clipboard.write([clipboardItem]);
        showToast('Outlook formatted email copied to clipboard! (Ctrl+V in Outlook)');
      } else {
        fallbackCopyHtml(htmlContent);
      }
    } catch (err) {
      console.warn('ClipboardItem API error, using DOM selection fallback:', err);
      fallbackCopyHtml(htmlContent);
    }
  }

  function fallbackCopyHtml(htmlContent) {
    const container = document.createElement('div');
    container.innerHTML = htmlContent;
    container.style.position = 'fixed';
    container.style.pointerEvents = 'none';
    container.style.opacity = '0';
    document.body.appendChild(container);

    const range = document.createRange();
    range.selectNodeContents(container);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    document.execCommand('copy');
    selection.removeAllRanges();
    document.body.removeChild(container);
    showToast('Copied email to clipboard! (Fallback Mode)');
  }

  function copyPlainTextEmail() {
    const shipment = shipments.find(s => s.id === selectedShipmentId);
    if (!shipment) return;

    const textContent = generateEmailPlainText(shipment);
    navigator.clipboard.writeText(textContent).then(() => {
      showToast('Plain text email copied to clipboard!');
    });
  }

  function copySubjectLine() {
    const subject = emailSubjectInput.value;
    navigator.clipboard.writeText(subject).then(() => {
      showToast('Subject line copied to clipboard!');
    });
  }

  // Toast Notification helper
  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    toastMessage.textContent = message;
    toast.classList.remove('hidden');

    setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  }
});
