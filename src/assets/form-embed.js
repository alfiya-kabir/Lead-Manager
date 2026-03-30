(function() {
    // Helper function to load Tailwind
    function loadTailwind() {
      if (!document.querySelector('link[href*="tailwindcss"]')) {
        var script = document.createElement('script');
        script.src = 'https://cdn.tailwindcss.com';
        document.head.appendChild(script);
      }
    }

    // Helper function to render form
    function renderForm(targetId, width) {
        var container = document.getElementById(targetId);
        if (!container) {
            console.warn('Form container not found:', targetId);
            return;
        }

        // Apply width if provided
        if (width) {
            container.style.width = width;
        }
        
        // Add styling classes
        container.className += ' max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md font-sans my-8';

        var content = `
          <div class="mb-6 border-b pb-4">
            <h1 class="text-2xl font-bold mb-2">Contact Us Form</h1>
            <p class="text-gray-600">Please fill out this form and we'll get back to you shortly.</p>
          </div>
          <form>
            <div class="mb-4"><label class="block text-sm font-medium mb-1">Full Name <span class="text-red-500">*</span></label><input type="text" name="1" placeholder="Enter your full name" class="w-full p-2 border rounded-md" required /><p class="text-xs text-gray-500 mt-1">We'll use this to address you properly</p></div><div class="mb-4"><label class="block text-sm font-medium mb-1">Email Address <span class="text-red-500">*</span></label><input type="email" name="2" placeholder="your.email@example.com" class="w-full p-2 border rounded-md" required /></div><div class="mb-4"><label class="block text-sm font-medium mb-1">Phone</label><input type="tel" name="1770717702956" placeholder="Enter phone" class="w-full p-2 border rounded-md"  /></div><div class="mb-4"><label class="block text-sm font-medium mb-1">Email</label><input type="email" name="1770717693692" placeholder="Enter email" class="w-full p-2 border rounded-md"  /></div><div class="mb-4"><label class="block text-sm font-medium mb-1">Textarea</label><textarea name="1770717691804" placeholder="Enter textarea" class="w-full p-2 border rounded-md" ></textarea></div>
            <div class="mt-6">
              <button type="submit" class="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition">Submit</button>
            </div>
          </form>
        `;
        
        container.innerHTML = content;
    }

    // Main execution
    loadTailwind();

    // Try to find the script tag that loaded this to get config
    // We look for any script that has data-form-id attribute
    // Since the user might have multiple forms, we should ideally find the one that matches THIS file
    // But since this file is dynamically generated, we can't search by src filename easily if renamed.
    // However, the user provided snippet uses data-form-id on the script tag.
    // We can assume the script tag is present in the DOM.
    
    // We will look for ALL scripts with data-form-id, and try to render them if not already rendered.
    // To prevent re-rendering, we can mark the container.
    
    var scripts = document.querySelectorAll('script[data-form-id]');
    
    scripts.forEach(function(script) {
        var formId = script.getAttribute('data-form-id');
        var tenantId = script.getAttribute('data-tenant-id');
        var width = script.getAttribute('data-width');
        
        // Construct expected container ID based on user's pattern
        // User snippet: <div id="leadmanager-form-form_abc123xyz"></div>
        // Pattern seems to be: leadmanager-form-{formId}
        var targetId = 'leadmanager-form-' + formId;
        
        // Check if this container is already rendered (simple check)
        var container = document.getElementById(targetId);
        if (container && container.innerHTML.trim() === '') {
             renderForm(targetId, width);
        }
    });

  })();