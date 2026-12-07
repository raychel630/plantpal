<?php
$pageKey   = 'insights';
$pageTitle = 'Growth journal — PlantPal';
$pageName  = 'Growth journal';
include __DIR__ . '/includes/header.php';
?>
        <div class="page-intro journal-page-intro"><p class="eyebrow">A SPACE TO REFLECT</p><h1>Your growth journal</h1><p class="subheading">Keep your plant moments and notes together in one quiet place.</p></div>
        <section class="journal-workspace" aria-label="Growth journal">
          <aside class="journal-index">
            <div class="journal-index-head">
              <p class="eyebrow">YOUR PLANT STORY</p>
              <div class="journal-index-title"><h2>Entries</h2><span id="journalEntryCount">0</span></div>
              <button class="button button-primary journal-new-entry" id="addJournalEntry" type="button"><span>＋</span> New entry</button>
            </div>
            <div class="journal-list" id="journalEntries" aria-label="Journal entries"></div>
          </aside>
          <section class="journal-writing-area" aria-label="Selected journal entry">
            <article class="journal-detail" id="journalDetail"></article>
            <form class="journal-form" id="journalForm" hidden>
              <p class="eyebrow">CAPTURE A MOMENT</p><h2 id="journalFormHeading">Write a journal entry</h2>
              <label class="field-label">Entry title<input name="title" required maxlength="70" placeholder="e.g. A new leaf appeared"></label>
              <label class="field-label">Plant<select name="plant" id="journalPlant"></select></label>
              <label class="field-label">Your note<textarea name="note" required maxlength="500" rows="8" placeholder="What did you notice today?"></textarea></label>
              <div class="form-actions"><button class="button button-quiet" id="cancelJournalEntry" type="button">Cancel</button><button class="button button-primary" id="journalSubmitButton" type="submit">Save entry</button></div>
            </form>
          </section>
        </section>
<?php include __DIR__ . '/includes/footer.php'; ?>
