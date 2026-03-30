import type { FormBuilderField, formStyle } from '../../../../types/form-builder';
import { getApiBaseUrl } from '@/lib/config';

import sharedDropdownJS from './templates/dropdown.js?raw';
import flatpickrCustomCSS from './templates/flatpickr.css?raw';
import embedStylesTemplate from './templates/embed.css?raw';
import embedLogicTemplate from './templates/embed.js?raw';

/**
 * Encodes special characters to prevent XSS.
 * Safely handles undefined or null inputs.
 */
const escapeHtml = (str: string | undefined | null): string => {
  if (!str) return '';
  return str
    .toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/**
 * Shared template for the custom searchable dropdown.
 * Produces identical HTML for both HTML Preview and JS Embed.
 */
const getDropdownTemplate = (field: FormBuilderField, isMulti: boolean, cls: { wrap: string; trigger: string; label: string; chevron: string; menu: string; search: string; opts: string; opt: string; noRes: string; select: string }) => {
  const optionsHTML = field.options?.map(opt => `<div class="${cls.opt}" data-value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</div>`).join('') || '';
  const selectOptions = field.options?.map(opt => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`).join('') || '';
  return `<div class="${cls.wrap}">
    <button type="button" class="${cls.trigger}">
      <span class="${cls.label}">${escapeHtml(field.placeholder) || 'Select...'}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16" class="${cls.chevron}"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div class="${cls.menu} hidden">
      <div style="padding:8px;border-bottom:1px solid #f3f4f6;">
        <input type="text" class="${cls.search}" placeholder="Search..." />
      </div>
      <div class="${cls.opts}">
        ${optionsHTML}
        <div class="${cls.noRes} hidden">No results found.</div>
      </div>
    </div>
    <select name="${escapeHtml(field.label)}" class="${cls.select}" style="opacity:0; position:absolute; z-index:-1; top:0; left:0; width:100%; height:100%; pointer-events:none;" ${isMulti ? 'multiple' : ''} ${field.required ? 'required' : ''}>
      ${!isMulti ? '<option value="">Select</option>' : ''}
      ${selectOptions}
    </select>
  </div>`;
};

export const generateFormHTML = (fields: FormBuilderField[], title: string, description: string, styles: formStyle, successMessage: string = 'Form submitted successfully!', tenantId?: number, formUuid?: string): string => {
  const formContent = fields.map(field => {
    if (field.hidden) {
      return `<input type="hidden" name="${escapeHtml(field.label)}" value="${escapeHtml(field.defaultValue)}" />`;
    }
    let fieldHTML = '';
    const label = `<label class="block text-sm font-medium mb-1 break-all" style="color: ${styles.textPrimaryColor}">${escapeHtml(field.label)}${field.required ? ' <span class="text-red-500">*</span>' : ''}</label>`;
    const helpText = field.helpText ? `<p class="text-xs mt-1 break-all">${escapeHtml(field.helpText)}</p>` : '';
    const widthClass = field.layout?.width === '50%' ? 'w-1/2 px-2' : 'w-full px-2';

    switch (field.type) {
      case 'heading':
        return `<div class="w-full px-2 mt-6 first:mt-0">
          <h3 class="text-md font-semibold break-all" style="color: ${styles.textSecondaryColor}">${escapeHtml(field.label)}</h3>
          ${helpText}
        </div>`;
      case 'divider':
        return `<div class="w-full px-2 mt-2 mb-4">
          <hr class="border-t border-gray-200" />
        </div>`;
      case 'textarea':
        fieldHTML = `<textarea 
          name="${escapeHtml(field.label)}" 
          placeholder="${escapeHtml(field.placeholder)}" 
          class="w-full min-h-[100px] rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-sm shadow-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500" 
          ${field.required ? 'required' : ''}
          ${field.enableValidation && field.minLength !== undefined && field.minLength !== null ? `minlength="${field.minLength}"` : ''}
          ${field.enableValidation && field.maxLength !== undefined && field.maxLength !== null ? `maxlength="${field.maxLength}"` : ''}
          ${field.readOnly ? 'disabled style="cursor:not-allowed;opacity:0.6;"' : ''}
        >${field.readOnly && field.defaultValue ? escapeHtml(field.defaultValue) : ''}</textarea>`;
        break;
      case 'select':
      case 'multiselect':
        fieldHTML = getDropdownTemplate(field, field.type === 'multiselect', {
          wrap: 'relative dd-wrap',
          trigger: 'dd-trigger flex h-12 w-full items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-sm shadow-sm cursor-pointer',
          label: 'truncate dd-label text-gray-500',
          chevron: 'opacity-40 shrink-0',
          menu: 'dd-menu absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden',
          search: 'dd-search w-full py-2 px-3 text-sm outline-none bg-white border border-gray-100 rounded-md',
          opts: 'dd-opts max-h-48 overflow-y-auto py-1',
          opt: 'px-3 py-2 cursor-pointer text-sm dd-opt hover:bg-gray-50 break-all',
          noRes: 'dd-nores text-sm text-gray-500 p-3 text-center',
          select: 'dd-select'
        });
        break;
      case 'date':
        fieldHTML = `<div class="relative">
          <input type="text" name="${escapeHtml(field.label)}" value="${field.readOnly && field.defaultValue ? escapeHtml(field.defaultValue) : ''}" placeholder="${escapeHtml(field.placeholder || 'Pick a date')}" class="flatpickr-date w-full h-12 pl-9 pr-3 rounded-lg border border-gray-100 bg-gray-50 py-2 text-sm shadow-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500 cursor-pointer" ${field.required ? 'required' : ''} onkeydown="return false;" onpaste="return false;" ${field.readOnly ? 'disabled style="cursor:not-allowed;opacity:0.6;"' : ''} />
          <div class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          </div>
        </div>`;
        break;
      case 'checkbox':
        if (field.options && field.options.length > 0) {
          fieldHTML = `<div class="space-y-2 checkbox-group">
            ${field.options.map(opt => `
              <div class="flex items-start space-x-2">
                <input type="checkbox" name="${escapeHtml(field.label)}" value="${escapeHtml(opt.value)}" id="${field.id}_${escapeHtml(opt.value)}" class="mt-1" ${field.required ? `required onchange="const g=this.closest('.checkbox-group').querySelectorAll('input[type=checkbox]');const c=Array.from(g).some(x=>x.checked);g.forEach(x=>x.required=!c)"` : ''} />
                <label for="${field.id}_${escapeHtml(opt.value)}" class="text-sm break-all flex-1">${escapeHtml(opt.label)}</label>
              </div>`).join('')}
          </div>`;
        } else {
          fieldHTML = `<div class="flex items-start space-x-2">
            <input type="checkbox" name="${escapeHtml(field.label)}" id="${field.id}" class="mt-1" ${field.required ? 'required' : ''} />
            <label for="${field.id}" class="text-sm break-all flex-1">${escapeHtml(field.label)}</label>
          </div>`;
        }
        return `<div class="${widthClass} mb-4">${label}${fieldHTML}${helpText}</div>`;
      case 'radio':
        if (field.options && field.options.length > 0) {
          fieldHTML = `<div class="space-y-2">
            ${field.options.map(opt => `
              <div class="flex items-start space-x-2">
                <input type="radio" name="${escapeHtml(field.label)}" value="${escapeHtml(opt.value)}" id="${field.id}_${escapeHtml(opt.value)}" class="mt-1" ${field.required ? 'required' : ''} />
                <label for="${field.id}_${escapeHtml(opt.value)}" class="text-sm break-all flex-1">${escapeHtml(opt.label)}</label>
              </div>`).join('')}
          </div>`;
        } else {
          fieldHTML = `<div class="flex items-start space-x-2">
            <input type="radio" name="${escapeHtml(field.label)}" id="${field.id}" class="mt-1" ${field.required ? 'required' : ''} />
            <label for="${field.id}" class="text-sm break-all flex-1">${escapeHtml(field.label)}</label>
          </div>`;
        }
        return `<div class="${widthClass} mb-4">${label}${fieldHTML}${helpText}</div>`;
      case 'terms':
        const termsLabel = field.label || 'I agree to the Terms and Conditions';
        const escapedTermsLabel = escapeHtml(termsLabel);
        const termsLink = field.linkUrl && field.linkUrl.startsWith('http') ? `<div class="pl-6 mt-1"><a href="${escapeHtml(field.linkUrl)}" target="_blank" rel="noopener noreferrer" class="text-xs text-blue-600 hover:underline">View Terms & Conditions</a></div>` : '';
        return `<div class="w-full px-2 mb-4">
          <div class="flex items-start gap-2">
            <input type="checkbox" name="${escapedTermsLabel}" id="terms-${field.id}" required class="mt-1" />
            <label for="terms-${field.id}" class="text-sm cursor-pointer break-all flex-1" style="color: ${styles.textPrimaryColor}">${escapedTermsLabel}</label>
          </div>
          ${termsLink}
        </div>`;
      case 'captcha':
        fieldHTML = `<div class="flex flex-col space-y-2">
          <div class="flex items-center space-x-4">
            <canvas id="captcha-canvas" width="150" height="50" class="border rounded bg-white shadow-inner cursor-pointer" title="Click to refresh"></canvas>
            <button type="button" id="refresh-captcha" class="text-xs text-blue-600 hover:underline">Refresh</button>
          </div>
            <input 
            type="text" 
            name="captcha_answer" 
            id="captcha-input"
            placeholder="Enter the text above" 
            class="w-full h-12 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-sm shadow-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500" 
            required
          />
          <p id="captcha-error" class="text-red-500 text-xs mt-1 hidden">Incorrect CAPTCHA. Please try again.</p>
        </div>`;
        break;
      default:
        const minAttr = field.type === 'number' ? 'min' : 'minlength';
        const maxAttr = field.type === 'number' ? 'max' : 'maxlength';

        const inputPrevention = field.type === 'number'
          ? `oninput="this.value = !!this.value && Math.abs(this.value) >= 0 ? Math.abs(this.value) : null"`
          : field.type === 'tel'
            ? `oninput="this.value = this.value.replace(/[^0-9+\\-() ]/g, '')"`
            : '';

        fieldHTML = `<input 
          type="${field.type}" 
          name="${escapeHtml(field.label)}" 
          placeholder="${escapeHtml(field.placeholder)}" 
          value="${field.readOnly && field.defaultValue ? escapeHtml(field.defaultValue) : ''}" 
          class="w-full h-12 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-sm shadow-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500" 
          ${field.required ? 'required' : ''}
          ${field.enableValidation && field.minLength !== undefined && field.minLength !== null ? `${minAttr}="${field.minLength}"` : ''}
          ${field.enableValidation && field.maxLength !== undefined && field.maxLength !== null ? `${maxAttr}="${field.maxLength}"` : ''}
          ${inputPrevention}
          ${field.readOnly ? 'disabled style="cursor:not-allowed;opacity:0.6;"' : ''}
        />`;
    }

    return `<div class="${widthClass} mb-4">
      ${label}
      ${fieldHTML}
      ${helpText}
    </div>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">
    <script src="https://cdn.jsdelivr.net/npm/flatpickr"></script>
    <style>
        body { font-family: sans-serif; }
        html, body { height: 100%; margin: 0; }
        .form-scroll-container { width: 100%; }
        .dd-opt.selected { background: #eff6ff; color: #2563eb; }
        ${flatpickrCustomCSS}
    </style>
</head>
<body class="p-8">
    <div class="form-scroll-container max-w-2xl mx-auto p-6 rounded-lg shadow-md" style="background-color: ${styles.backgroundColor};">
        <div class="mb-6 border-b pb-4" style="border-color: ${styles.textPrimaryColor}33">
            <h1 class="text-2xl font-bold mb-2 break-all" style="color: ${styles.textPrimaryColor}cc">${escapeHtml(title)}</h1>
            <p class="break-all" style="color: ${styles.textSecondaryColor}cc">${escapeHtml(description)}</p>
        </div>
        <form id="generated-form">
            <div class="flex flex-wrap -mx-2">${formContent}</div>
            <div class="mt-6 px-2">
                <button type="submit" class="w-full text-white p-2 rounded-md hover:opacity-90 transition" style="background-color: ${styles.buttonBgColor}">Submit</button>
            </div>
        </form>
        <div id="lm-success" class="hidden">
            <div class="flex flex-col items-center space-y-4 rounded-lg border border-dashed border-gray-300 p-8 text-center shadow-md">
                <div class="flex h-12 w-12 items-center justify-center rounded-full border-2 border-green-200 bg-green-50">
                    <span class="text-xl">✅</span>
                </div>
                <h3 class="text-lg font-semibold" style="color: ${styles.textPrimaryColor}">Message Sent!</h3>
                <p class="text-sm break-all" style="color: ${styles.textSecondaryColor}cc">${escapeHtml(successMessage)}</p>
                <div id="data-captured"></div>
                <button type="button" onclick="window.location.reload()" class="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline">Send another message</button>
            </div>
        </div>
    </div>
    <script>
        const canvas = document.getElementById('captcha-canvas');
        let captchaText = '';

        function generateCaptcha() {
        
            const ctx = canvas.getContext('2d');
            const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
            captchaText = '';
            for (let i = 0; i < 6; i++) {
                captchaText += chars.charAt(Math.floor(Math.random() * chars.length));
            }

            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Background noise
            for (let i = 0; i < 30; i++) {
                ctx.strokeStyle = \`rgba(\${Math.random() * 255}, \${Math.random() * 255}, \${Math.random() * 255}, 0.2)\`;
                ctx.beginPath();
                ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
                ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
                ctx.stroke();
            }

            // Draw text
            ctx.font = 'bold 28px sans-serif';
            ctx.textBaseline = 'middle';
            for (let i = 0; i < captchaText.length; i++) {
                const x = 20 + i * 20;
                const y = 25 + (Math.random() * 10 - 5);
                const angle = (Math.random() * 0.4 - 0.2);
                
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(angle);
                ctx.fillStyle = \`rgb(\${Math.random() * 150}, \${Math.random() * 150}, \${Math.random() * 150})\`;
                ctx.fillText(captchaText[i], 0, 0);
                ctx.restore();
            }

            // Foreground noise (lines)
            for (let i = 0; i < 5; i++) {
                ctx.strokeStyle = \`rgba(0, 0, 0, \${Math.random() * 0.3})\`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
                ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
                ctx.stroke();
            }
            // const errorEl = document.getElementById('captcha-error');
            // if (errorEl) errorEl.classList.add('hidden');
        }

        if (canvas) {
            generateCaptcha();
            const handleRefresh = () => {
                generateCaptcha();
                const errorEl = document.getElementById('captcha-error');
                if (errorEl) errorEl.classList.add('hidden');
            };
            canvas.onclick = handleRefresh;
            document.getElementById('refresh-captcha').onclick = handleRefresh;
        }

        document.getElementById('generated-form').addEventListener('submit', function(e) {
            e.preventDefault();

            if (!this.checkValidity()) {
                this.reportValidity();
                return;
            }

            if (canvas) {
                const userAns = document.getElementById('captcha-input').value.trim();
                const errorEl = document.getElementById('captcha-error');
                if (userAns !== captchaText) {
                    errorEl.classList.remove('hidden');
                    generateCaptcha();
                    document.getElementById('captcha-input').value = '';
                    return;
                } else {
                    errorEl.classList.add('hidden');
                }
            }

            const formData = new FormData(this);
            const resultsDiv = document.getElementById('lm-success');
            const dataDiv = document.getElementById('data-captured');
            this.classList.add('hidden');
            const data = {};
            formData.forEach((value, key) => {
              // Exclude captcha_answer and Terms & Conditions from payload
              if (key !== 'captcha_answer' && key !== 'I agree to the Terms and Conditions') {
                if (data.hasOwnProperty(key)) {
                  data[key] = data[key] + ', ' + value;
                } else {
                  data[key] = value;
                }
              }
            });

            // Show loading state
            // dataDiv.innerHTML = \`<div class="mt-4 text-sm text-gray-500">Submitting...</div>\`;

            // Submit to API if tenantId and formUuid are provided
            const apiTenantId = '${tenantId || ''}';
            const apiFormUuid = '${formUuid || ''}';
            const baseUrl = '${getApiBaseUrl() || 'http://vpn.seqato.com:8070'}';

            if (apiTenantId && apiFormUuid && baseUrl) {
                fetch(\`\${baseUrl}/api/v1/form/external/lead-submission/\${apiTenantId}/\${apiFormUuid}\`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data)
                })
                .then(response => {
                    if (!response.ok) throw new Error('Submission failed');
                    return response.json();
                })
                .then(result => {
                    dataDiv.innerHTML = \`\`;
                    resultsDiv.classList.remove('hidden');
                    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                })
                .catch(error => {
                    dataDiv.innerHTML = \`<div class="mt-4 text-sm text-red-500">Submission failed. Please try again.</div>\`;
                    resultsDiv.classList.remove('hidden');
                    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                });
            } else {
                // Fallback: show JSON output if no tenantId/formUuid
                // dataDiv.innerHTML = \`<div class="mt-4">
                 //       <h3 class="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">JSON Output:</h3>
                //       <pre class="bg-gray-900 text-green-400 p-4 rounded-md overflow-x-auto text-sm font-mono shadow-inner">\${JSON.stringify(data, null, 2)}</pre>
                //   </div>\`;
                resultsDiv.classList.remove('hidden');
                resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
        // Searchable dropdown logic
        ${sharedDropdownJS}
        // Initialize Flatpickr on date inputs
        document.querySelectorAll('.flatpickr-date').forEach(function(el) {
          flatpickr(el, { dateFormat: 'Y-m-d', allowInput: true, monthSelectorType: 'static', disableMobile: true });
        });
    </script>
</body>
</html>`;
};

export const generateEmbedJS = (
  fields: FormBuilderField[],
  title: string,
  description: string,
  styles: formStyle,
  successMessage: string = 'Form submitted successfully!',
  tenantId?: number,
  formUuid?: string
): string => {

  const fieldsHTML = fields.map(field => {
    if (field.hidden) {
      return `<input type="hidden" name="${escapeHtml(field.label)}" value="${escapeHtml(field.defaultValue)}" />`;
    }
    const labelHTML = `<label class="lm-label">${escapeHtml(field.label)}${field.required ? ' <span class="lm-req">*</span>' : ''}</label>`;
    const helpHTML = field.helpText ? `<p class="lm-help">${escapeHtml(field.helpText)}</p>` : '';

    let inputHTML = '';
    const colClass = field.layout?.width === '50%' ? 'lm-col-6' : 'lm-col-12';
    switch (field.type) {
      case 'heading':
        return `<div class="lm-field lm-heading lm-col-12 break-all"><h3>${escapeHtml(field.label)}</h3>${helpHTML}</div>`;
      case 'divider':
        return `<div class="lm-field lm-divider lm-col-12"><hr /></div>`;
      case 'textarea':
        inputHTML = `<textarea name="${escapeHtml(field.label)}" placeholder="${escapeHtml(field.placeholder)}" ${field.required ? 'required' : ''} ${field.enableValidation && field.minLength !== undefined && field.minLength !== null ? `minlength="${field.minLength}"` : ''} ${field.enableValidation && field.maxLength !== undefined && field.maxLength !== null ? `maxlength="${field.maxLength}"` : ''} ${field.readOnly ? 'disabled style="cursor:not-allowed;opacity:0.6;"' : ''}>${field.readOnly && field.defaultValue ? escapeHtml(field.defaultValue) : ''}</textarea>`;
        break;
      case 'select':
      case 'multiselect':
        inputHTML = getDropdownTemplate(field, field.type === 'multiselect', {
          wrap: 'lm-dd',
          trigger: 'lm-dd-trigger',
          label: 'lm-dd-label',
          chevron: 'lm-dd-chevron',
          menu: 'lm-dd-menu',
          search: 'lm-dd-search',
          opts: 'lm-dd-opts',
          opt: 'lm-dd-opt',
          noRes: 'lm-dd-nores',
          select: 'lm-dd-select'
        });
        break;
      case 'date':
        inputHTML = `<div class="lm-dp">
          <input type="text" name="${escapeHtml(field.label)}" value="${field.readOnly && field.defaultValue ? escapeHtml(field.defaultValue) : ''}" placeholder="${escapeHtml(field.placeholder || 'Pick a date')}" class="lm-input lm-dp-input lm-flatpickr" ${field.required ? 'required' : ''} onkeydown="return false;" onpaste="return false;" ${field.readOnly ? 'disabled style="cursor:not-allowed;opacity:0.6;"' : ''} />
          <span class="lm-dp-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
        </div>`;
        break;
      case 'checkbox':
        if (field.options && field.options.length > 0) {
          inputHTML = `<div class="lm-choices-group checkbox-group">${field.options.map(opt => `<div class="lm-choice"><input type="checkbox" name="${escapeHtml(field.label)}" value="${escapeHtml(opt.value)}" id="${field.id}_${escapeHtml(opt.value)}" ${field.required ? `required onchange="const g=this.closest('.checkbox-group').querySelectorAll('input[type=checkbox]');const c=Array.from(g).some(x=>x.checked);g.forEach(x=>x.required=!c)"` : ''} /><label for="${field.id}_${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</label></div>`).join('')}</div>`;
        } else {
          inputHTML = `<div class="lm-choice"><input type="checkbox" name="${escapeHtml(field.label)}" id="${field.id}" ${field.required ? 'required' : ''} /><label for="${field.id}">${escapeHtml(field.label)}</label></div>`;
        }
        return `<div class="lm-field ${colClass}">${labelHTML}${inputHTML}${helpHTML}</div>`;
      case 'radio':
        if (field.options && field.options.length > 0) {
          inputHTML = `<div class="lm-choices-group">${field.options.map(opt => `<div class="lm-choice"><input type="radio" name="${escapeHtml(field.label)}" value="${escapeHtml(opt.value)}" id="${field.id}_${escapeHtml(opt.value)}" ${field.required ? 'required' : ''} /><label for="${field.id}_${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</label></div>`).join('')}</div>`;
        } else {
          inputHTML = `<div class="lm-choice"><input type="radio" name="${escapeHtml(field.label)}" id="${field.id}" ${field.required ? 'required' : ''} /><label for="${field.id}">${escapeHtml(field.label)}</label></div>`;
        }
        return `<div class="lm-field ${colClass}">${labelHTML}${inputHTML}${helpHTML}</div>`;
      case 'terms':
        const emTermsLabel = field.label || 'I agree to the Terms and Conditions';
        const escapedEmTermsLabel = escapeHtml(emTermsLabel);
        const emTermsLink = field.linkUrl && field.linkUrl.startsWith('http') ? `<div class="lm-terms-link"><a href="${escapeHtml(field.linkUrl)}" target="_blank" rel="noopener noreferrer">View Terms & Conditions</a></div>` : '';
        return `<div class="lm-field lm-col-12 lm-terms">
          <div class="lm-terms-row">
            <input type="checkbox" name="${escapedEmTermsLabel}" id="lm-terms-${field.id}" required />
            <label for="lm-terms-${field.id}">${escapedEmTermsLabel}</label>
          </div>
          ${emTermsLink}
        </div>`;
      case 'captcha':
        return `<div class="lm-field lm-captcha">
                    <label class="lm-label">${escapeHtml(field.label)} <span class="lm-req">*</span></label>
                    <div class="lm-captcha-row">
                        <canvas id="lm-canvas" width="150" height="50" class="lm-canvas" title="Click to refresh"></canvas>
                        <button type="button" id="lm-ref" class="lm-ref">Refresh</button>
                    </div>
                    <input type="text" id="lm-a" placeholder="Enter text" required class="lm-input" />
                    <p id="lm-err" class="lm-err hidden">Incorrect CAPTCHA. Please try again.</p>
                    ${helpHTML}
                </div>`;
      default:
        const minAttr = field.type === 'number' ? 'min' : 'minlength';
        const maxAttr = field.type === 'number' ? 'max' : 'maxlength';

        const inputPrevention = field.type === 'number'
          ? `oninput="this.value = !!this.value && Math.abs(this.value) >= 0 ? Math.abs(this.value) : null"`
          : field.type === 'tel'
            ? `oninput="this.value = this.value.replace(/[^0-9+\\-() ]/g, '')"`
            : '';

        inputHTML = `<input type="${field.type}" name="${escapeHtml(field.label)}" value="${field.readOnly && field.defaultValue ? escapeHtml(field.defaultValue) : ''}" placeholder="${escapeHtml(field.placeholder)}" ${field.required ? 'required' : ''} ${field.enableValidation && field.minLength !== undefined && field.minLength !== null ? `${minAttr}="${field.minLength}"` : ''} ${field.enableValidation && field.maxLength !== undefined && field.maxLength !== null ? `${maxAttr}="${field.maxLength}"` : ''} ${inputPrevention} ${field.readOnly ? 'disabled style="cursor:not-allowed;opacity:0.6;"' : ''} />`;
    }

    return `<div class="lm-field ${colClass}">${labelHTML}${inputHTML}${helpHTML}</div>`;
  }).join('');

  const shadowStyles = embedStylesTemplate
    .replace(/__BACKGROUND_COLOR__/g, styles.backgroundColor || '')
    .replace(/__TEXT_PRIMARY__/g, styles.textPrimaryColor || '')
    .replace(/__TEXT_SECONDARY__/g, styles.textSecondaryColor || '')
    .replace(/__BUTTON_BG__/g, styles.buttonBgColor || '');

  const escapedTitle = escapeHtml(title);
  const escapedDescription = escapeHtml(description);
  const escapedSuccessMessage = escapeHtml(successMessage);
  const safeBaseUrl = getApiBaseUrl() || 'http://vpn.seqato.com:8070';
  const apiTenantId = tenantId?.toString() || '';
  const apiFormUuid = formUuid || '';

  return embedLogicTemplate
    .replace("'${escapedTitle}'", JSON.stringify(escapedTitle))
    .replace("'${escapedDescription}'", JSON.stringify(escapedDescription))
    .replace("'${escapedSuccessMessage}'", JSON.stringify(escapedSuccessMessage))
    .replace("'${fieldsHTML}'", JSON.stringify(fieldsHTML))
    .replace("'${shadowStyles}'", JSON.stringify(shadowStyles.replace(/\s+/g, ' ')))
    .replace("'${apiTenantId}'", JSON.stringify(apiTenantId))
    .replace("'${apiFormUuid}'", JSON.stringify(apiFormUuid))
    .replace("'${baseUrl}'", JSON.stringify(safeBaseUrl))
    .replace("'${styles.buttonBgColor}'", JSON.stringify(styles.buttonBgColor || ''))
    .replace("'${styles.backgroundColor}'", JSON.stringify(styles.backgroundColor || ''))
    .replace("'${styles.textPrimaryColor}'", JSON.stringify(styles.textPrimaryColor || ''))
    .replace("'${flatpickrCustomCSS}'", JSON.stringify(flatpickrCustomCSS.replace(/\n/g, '')));
};
