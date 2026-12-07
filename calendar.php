<?php
$pageKey   = 'calendar';
$pageTitle = 'Care calendar — PlantPal';
$pageName  = 'Care calendar';
include __DIR__ . '/includes/header.php';
?>
        <div class="page-intro"><p class="eyebrow">A GENTLE ROUTINE</p><h1>Care calendar</h1><p class="subheading">See when to check your plants and plan the week ahead. These are reminders, not instructions to water; check the soil first.</p></div>
        <section class="section-block calendar-today">
          <div class="section-heading"><div><p class="eyebrow">START HERE</p><h2>Today's care</h2></div><span class="calendar-date" id="calendarTodayLabel"></span></div>
          <div class="task-strip" id="calendarTodayTasks"></div>
        </section>
        <section class="section-block">
          <div class="section-heading"><div><p class="eyebrow">ONE DAY AT A TIME</p><h2>This week</h2></div></div>
          <div class="calendar-grid" id="calendarWeek"></div>
        </section>
<?php include __DIR__ . '/includes/footer.php'; ?>
