      </div>
    </main>
  </div>

  <div class="modal-backdrop" id="plantModal" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-head"><h2 id="modalTitle">Add a new plant</h2><button class="close-btn" id="closeModal" type="button" aria-label="Close">×</button></div>
      <form id="plantForm">
        <label class="field-label">Scientific name<input id="plantNameInput" name="name" required maxlength="70" placeholder="Monstera deliciosa" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="plantGuideSuggestions"></label>
        <div class="plant-guide-suggestions" id="plantGuideSuggestions" role="listbox" aria-label="Plant care suggestions" hidden></div>
        <label class="field-label">Common name<input name="type" maxlength="70" placeholder="Swiss cheese plant"></label>
        <div class="form-row">
          <label class="field-label">Room
            <select name="room">
              <option>Living room</option><option>Bedroom</option><option>Office</option><option>Kitchen</option><option>Bathroom</option>
            </select>
          </label>
          <label class="field-label" id="plantFrequencyField">Check soil every
            <select name="frequency">
              <option value="5">5 days</option><option value="7" selected>7 days</option><option value="10">10 days</option><option value="14">14 days</option><option value="21">21 days</option>
            </select>
          </label>
        </div>
        <p class="plant-guide-summary" id="plantGuideSummary" hidden></p>
        <div class="form-row">
          <label class="field-label">Last watered
            <select name="watered">
              <option value="0">Today</option><option value="1">1 day ago</option><option value="3">3 days ago</option><option value="5">5 days ago</option><option value="7">7 days ago</option><option value="10">10 days ago</option><option value="14">14 days ago</option>
            </select>
          </label>
          <label class="field-label">Emoji<input name="emoji" maxlength="8" value="🌿" placeholder="🌿"></label>
        </div>
        <div class="plant-photo-picker">
          <div class="plant-photo-preview" id="plantPhotoPreview" role="img" aria-label="Plant photo preview">🌿</div>
          <div class="plant-photo-actions">
            <label class="button button-quiet plant-photo-select">Add photo<input id="plantPhotoInput" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label>
            <button class="profile-remove-photo" id="removePlantPhoto" type="button" hidden>Remove photo</button>
            <small id="plantPhotoStatus" role="status" aria-live="polite">PNG, JPG, WEBP, or GIF · up to 5 MB</small>
          </div>
        </div>
        <div class="form-actions"><button class="button button-quiet" id="cancelModal" type="button">Cancel</button><button class="button button-primary" type="submit">Add to my jungle <span>↗</span></button></div>
      </form>
    </div>
  </div>

  <div class="modal-backdrop" id="profileModal" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="profileTitle">
      <div class="modal-head"><h2 id="profileTitle">Your profile</h2><button class="close-btn" id="closeProfileModal" type="button" aria-label="Close">×</button></div>
      <form id="profileForm">
        <div class="profile-editor"><div class="profile-preview avatar" id="profilePreview">P</div><label class="button button-quiet">Choose photo<input id="profilePhotoInput" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label><button class="profile-remove-photo" id="removeProfilePhoto" type="button">Remove photo</button></div>
        <label class="field-label">Name<input name="name" required maxlength="70"></label>
        <label class="field-label">Email<input name="email" type="email" required maxlength="254"></label>
        <label class="field-label">Bio<textarea name="bio" maxlength="160" rows="3" placeholder="A little about you and your plants..."></textarea></label>
        <div class="form-actions"><button class="button button-quiet" id="cancelProfileModal" type="button">Cancel</button><button class="button button-primary" type="submit">Save profile <span>↗</span></button></div>
      </form>
    </div>
  </div>

  <div class="modal-backdrop" id="settingsModal" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
      <div class="modal-head"><h2 id="settingsTitle">Settings</h2><button class="close-btn" id="closeSettingsModal" type="button" aria-label="Close">×</button></div>
      <form id="settingsForm">
        <label class="field-label">Theme<select name="theme"><option value="light">Light</option><option value="dark">Dark</option></select></label>
        <label class="field-label">Start page<select name="startPage"><option value="dashboard">Overview</option><option value="plants">My plants</option><option value="calendar">Care calendar</option><option value="library">Plant library</option><option value="wishlist">Wishlist</option><option value="insights">Growth journal</option></select></label>
        <button class="text-link" id="resetSettings" type="button">Reset to defaults</button>
        <button class="nav-link sign-out" id="signOutBtn" type="button"><span class="nav-icon">↪</span><span>Sign out</span></button>
        <div class="form-actions"><button class="button button-quiet" id="cancelSettingsModal" type="button">Cancel</button><button class="button button-primary" type="submit">Save settings <span>↗</span></button></div>
      </form>
    </div>
  </div>

  <div class="modal-backdrop" id="weatherModal" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="weatherModalTitle">
      <div class="modal-head"><h2 id="weatherModalTitle">Set your weather city</h2><button class="close-btn" id="closeWeatherModal" type="button" aria-label="Close">×</button></div>
      <form id="weatherCityForm">
        <label class="field-label">City or city, country<input name="city" required maxlength="100" placeholder="e.g. Singapore or Paris, France" autocomplete="address-level2"></label>
        <p class="weather-privacy">Your city name is sent to Open-Meteo to find the location and current weather. PlantPal does not request your device location.</p>
        <p class="weather-attribution">Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>.</p>
        <p class="weather-error" id="weatherError" role="alert" hidden></p>
        <div class="form-actions"><button class="button button-quiet" id="cancelWeatherModal" type="button">Cancel</button><button class="button button-primary" type="submit">Show local weather <span>↗</span></button></div>
      </form>
    </div>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
</body>
</html>
