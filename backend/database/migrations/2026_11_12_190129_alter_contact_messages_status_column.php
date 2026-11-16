<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE contact_messages MODIFY COLUMN status VARCHAR(30) DEFAULT 'new'");
        DB::statement("UPDATE contact_messages SET status = 'new' WHERE status = 'unread'");
        DB::statement("UPDATE contact_messages SET status = 'in_progress' WHERE status = 'read'");
        DB::statement("UPDATE contact_messages SET status = 'resolved' WHERE status = 'replied'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE contact_messages MODIFY COLUMN status ENUM('unread', 'read', 'replied') DEFAULT 'unread'");
    }
};
