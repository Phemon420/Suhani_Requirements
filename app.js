// Accessorial Cost Email Generator Application Logic

document.addEventListener('DOMContentLoaded', () => {
  // Application State
  let shipments = [];
  let selectedShipmentId = null;
  let groupBy = 'shipper';

  // Default Template Settings
  let settings = {
    chassis: '3 days free time',
    storage: '3 days free time',
    waiting: '3 hours free from the appointment time',
    subjectFormat: 'Accessorial charges - {CONTAINER} / {SHIPPER}',
    salutation: 'Hello Sir,',
    introText: 'Pls find below additional accessorial cost applicable of this shipment, kindly approve to raise bill',
    closingNote: 'Please approve the same at your earliest convenience. If we do not receive your approval within 3 days, we will consider it as approved and we will bill the same.'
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

  initEventListeners();

  function initEventListeners() {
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

    btnLoadSample.addEventListener('click', loadSampleData);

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

    btnCopyOutlook.addEventListener('click', copyOutlookEmail);
    btnCopyText.addEventListener('click', copyPlainTextEmail);
    btnCopySubject.addEventListener('click', copySubjectLine);

    btnOpenSettings.addEventListener('click', () => {
      document.getElementById('settingChassis').value = settings.chassis;
      document.getElementById('settingStorage').value = settings.storage;
      document.getElementById('settingWaiting').value = settings.waiting;
      document.getElementById('settingSubjectFormat').value = settings.subjectFormat;
      document.getElementById('settingSalutation').value = settings.salutation;
      document.getElementById('settingIntroText').value = settings.introText;
      if (document.getElementById('settingClosingNote')) {
        document.getElementById('settingClosingNote').value = settings.closingNote;
      }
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
      if (document.getElementById('settingClosingNote')) {
        settings.closingNote = document.getElementById('settingClosingNote').value.trim();
      }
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
        introText: 'Pls find below additional accessorial cost applicable of this shipment, kindly approve to raise bill',
        closingNote: 'Please approve the same at your earliest convenience. If we do not receive your approval within 3 days, we will consider it as approved and we will bill the same.'
      };
      document.getElementById('settingChassis').value = settings.chassis;
      document.getElementById('settingStorage').value = settings.storage;
      document.getElementById('settingWaiting').value = settings.waiting;
      document.getElementById('settingSubjectFormat').value = settings.subjectFormat;
      document.getElementById('settingSalutation').value = settings.salutation;
      document.getElementById('settingIntroText').value = settings.introText;
      if (document.getElementById('settingClosingNote')) {
        document.getElementById('settingClosingNote').value = settings.closingNote;
      }
      showToast('Settings reset to defaults.');
    });
  }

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

  function processCSVData(data) {
    shipments = [];
    let currentContainer = null;
    let recordIndex = 1;

    data.forEach(row => {
      const containerNo = getFieldValue(row, ['Container no', 'Container', 'Container No']);
      const shipper = getFieldValue(row, ['Shipper', 'SHIPPER']);
      const hbl = getFieldValue(row, ['HBL', 'Hbl']);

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

      if (shipper || hbl) {
        if (!currentContainer) {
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

    if (shipments.length > 0) {
      selectShipment(shipments[0].id);
    } else {
      clearSelection();
    }
  }

  function getFieldValue(row, fieldAliases) {
    for (let alias of fieldAliases) {
      if (row[alias] !== undefined && row[alias] !== null && row[alias].trim() !== '') {
        return row[alias].trim();
      }
    }
    return '';
  }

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

  function formatDateString(dateStr) {
    if (!dateStr) return 'N/A';
    const monthNames = {
      jan: 'January', feb: 'February', mar: 'March', apr: 'April',
      may: 'May', jun: 'June', jul: 'July', aug: 'August',
      sep: 'September', oct: 'October', nov: 'November', dec: 'December'
    };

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

  function populateDropdownFilters() {
    const shippers = [...new Set(shipments.map(s => s.shipper))].sort();
    const containers = [...new Set(shipments.map(s => s.containerNo))].sort();

    filterShipper.innerHTML = '<option value="">All Shippers</option>' + 
      shippers.map(s => `<option value="${s}">${s}</option>`).join('');

    filterContainer.innerHTML = '<option value="">All Containers</option>' + 
      containers.map(c => `<option value="${c}">${c}</option>`).join('');
  }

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

    document.querySelectorAll('.record-card').forEach(card => {
      card.addEventListener('click', () => {
        selectShipment(card.getAttribute('data-id'));
      });
    });
  }

  function selectShipment(id) {
    selectedShipmentId = id;
    renderRecordList();
    updateEmailPreview();
  }

  function clearSelection() {
    selectedShipmentId = null;
    previewContainer.classList.add('hidden');
    noSelectionState.classList.remove('hidden');
  }

  function updateEmailPreview() {
    const shipment = shipments.find(s => s.id === selectedShipmentId);
    if (!shipment) return;

    previewContainer.classList.remove('hidden');
    noSelectionState.classList.add('hidden');

    badgeShipper.textContent = shipment.shipper;
    badgeContainer.textContent = `Cont: ${shipment.containerNo}`;
    badgeHBL.textContent = `HBL: ${shipment.hbl}`;

    const subject = settings.subjectFormat
      .replace('{CONTAINER}', shipment.containerNo)
      .replace('{SHIPPER}', shipment.shipper)
      .replace('{HBL}', shipment.hbl)
      .replace('{BILL_NO}', shipment.billNo);

    emailSubjectInput.value = subject;
    btnMailto.href = `mailto:?subject=${encodeURIComponent(subject)}`;

    const emailHtml = generateEmailHTML(shipment);
    emailPreviewContent.innerHTML = emailHtml;
    rawHtmlTextarea.value = emailHtml;
  }

  function generateEmailHTML(s) {
    const vesselArrival = formatDateString(s.ata);
    const appointmentDate = formatDateString(s.podScheduled);

    return `
<div style="font-family: Calibri, Arial, Helvetica, sans-serif; font-size: 14px; color: #000000; line-height: 1.5; max-width: 800px;">
  <p style="margin-top: 0; margin-bottom: 14px;">${settings.salutation}</p>
  <p style="margin-top: 0; margin-bottom: 16px;">${settings.introText}</p>
  
  <!-- Table 1: Shipper Allocation Summary -->
  <table border="1" cellpadding="6" cellspacing="0" style="border-collapse: collapse; width: 100%; border: 1px solid #444444; font-size: 13px; font-family: Calibri, Arial, sans-serif; margin-bottom: 16px;">
    <thead>
      <tr style="background-color: #f2f2f2; color: #000000;">
        <th style="border: 1px solid #444444; padding: 6px 10px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Container</th>
        <th style="border: 1px solid #444444; padding: 6px 10px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Shipper</th>
        <th style="border: 1px solid #444444; padding: 6px 10px; text-align: left; background-color: #f2f2f2; font-weight: bold;">HBL</th>
        <th style="border: 1px solid #444444; padding: 6px 10px; text-align: left; background-color: #f2f2f2; font-weight: bold;">CBM</th>
        <th style="border: 1px solid #444444; padding: 6px 10px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Total Additional Charge</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="border: 1px solid #444444; padding: 6px 10px;">${s.containerNo}</td>
        <td style="border: 1px solid #444444; padding: 6px 10px;">${s.shipper}</td>
        <td style="border: 1px solid #444444; padding: 6px 10px;">${s.hbl}</td>
        <td style="border: 1px solid #444444; padding: 6px 10px;">${s.cbm}</td>
        <td style="border: 1px solid #444444; padding: 6px 10px; font-weight: bold; background-color: #ffff00; color: #000000;">${s.payable}</td>
      </tr>
    </tbody>
  </table>

  <!-- Schedule Dates -->
  <p style="margin: 4px 0;"><strong>Vessel arrival:</strong> ${vesselArrival}</p>
  <p style="margin: 4px 0 16px 0;"><strong>Appointment date:</strong> ${appointmentDate}</p>

  <!-- Proportionate Division Explanations -->
  <p style="margin-bottom: 6px;">The additional costs are being divided proportionately:</p>
  <ul style="margin-top: 0; margin-bottom: 16px; padding-left: 20px;">
    <li style="margin-bottom: 4px;"><strong>Chassis:</strong> ${settings.chassis}</li>
    <li style="margin-bottom: 4px;"><strong>Storage:</strong> ${settings.storage}</li>
    <li style="margin-bottom: 4px;"><strong>Waiting time:</strong> ${settings.waiting}</li>
  </ul>

  <!-- Table 2: Container Console Breakdown -->
  <table border="1" cellpadding="6" cellspacing="0" style="border-collapse: collapse; width: 100%; border: 1px solid #444444; font-size: 12px; font-family: Calibri, Arial, sans-serif; margin-bottom: 16px;">
    <thead>
      <tr style="background-color: #f2f2f2; color: #000000;">
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Container</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Shipper</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">HBL</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">CBM/Container</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Waiting</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Chassis</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Storage</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Liner Detention</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Toll</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Total</th>
        <th style="border: 1px solid #444444; padding: 6px 8px; text-align: left; background-color: #f2f2f2; font-weight: bold;">Per CBM</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="border: 1px solid #444444; padding: 6px 8px;">${s.containerNo}</td>
        <td style="border: 1px solid #444444; padding: 6px 8px;">Console</td>
        <td style="border: 1px solid #444444; padding: 6px 8px;">Console</td>
        <td style="border: 1px solid #444444; padding: 6px 8px;">${s.totalCbm}</td>
        <td style="border: 1px solid #444444; padding: 6px 8px;">${s.waiting}</td>
        <td style="border: 1px solid #444444; padding: 6px 8px;">${s.chassis}</td>
        <td style="border: 1px solid #444444; padding: 6px 8px;">${s.storage}</td>
        <td style="border: 1px solid #444444; padding: 6px 8px;">${s.linerDetention}</td>
        <td style="border: 1px solid #444444; padding: 6px 8px;">${s.toll}</td>
        <td style="border: 1px solid #444444; padding: 6px 8px; font-weight: bold;">${s.totalCharges}</td>
        <td style="border: 1px solid #444444; padding: 6px 8px;">${s.perCbmCharge}</td>
      </tr>
    </tbody>
  </table>

  <!-- Closing Approval Notice -->
  <p style="margin-top: 16px; margin-bottom: 8px;">${settings.closingNote}</p>
</div>`;
  }

  function generateEmailPlainText(s) {
    const vesselArrival = formatDateString(s.ata);
    const appointmentDate = formatDateString(s.podScheduled);

    return `${settings.salutation}

${settings.introText}

Container: ${s.containerNo} | Shipper: ${s.shipper} | HBL: ${s.hbl} | CBM: ${s.cbm} | Total Additional Charge: ${s.payable}

Vessel arrival: ${vesselArrival}
Appointment date: ${appointmentDate}

The additional costs are being divided proportionately:
• Chassis: ${settings.chassis}
• Storage: ${settings.storage}
• Waiting time: ${settings.waiting}

Container Breakdown:
Container: ${s.containerNo}
Shipper: Console | HBL: Console | CBM/Container: ${s.totalCbm}
Waiting: ${s.waiting} | Chassis: ${s.chassis} | Storage: ${s.storage} | Liner Detention: ${s.linerDetention} | Toll: ${s.toll} | Total: ${s.totalCharges} | Per CBM: ${s.perCbmCharge}

${settings.closingNote}
`;
  }

  function copyOutlookEmail() {
    const shipment = shipments.find(s => s.id === selectedShipmentId);
    if (!shipment) return;

    const previewEl = document.getElementById('emailPreviewContent');
    const selection = window.getSelection();
    selection.removeAllRanges();
    const range = document.createRange();
    range.selectNodeContents(previewEl);
    selection.addRange(range);

    let success = false;
    try {
      success = document.execCommand('copy');
    } catch (e) {
      console.error('execCommand copy error:', e);
    }
    
    selection.removeAllRanges();

    if (!success && navigator.clipboard && window.ClipboardItem) {
      const htmlContent = generateEmailHTML(shipment);
      const textContent = generateEmailPlainText(shipment);
      const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
      const textBlob = new Blob([textContent], { type: 'text/plain' });
      const item = new ClipboardItem({
        'text/html': htmlBlob,
        'text/plain': textBlob
      });
      navigator.clipboard.write([item]).then(() => {
        showToast('Outlook formatted email copied! Paste (Ctrl+V) directly in Outlook.');
      }).catch(() => {
        showToast('Copied text to clipboard!');
      });
    } else {
      showToast('Outlook formatted email copied! Paste (Ctrl+V) directly in Outlook.');
    }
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

  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    toastMessage.textContent = message;
    toast.classList.remove('hidden');

    setTimeout(() => {
      toast.classList.add('hidden');
    }, 3500);
  }
});