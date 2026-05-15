<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SchoolPersonal extends Model
{
    protected $table = 'school_personal';
    protected $primaryKey = 'id_school_personal';
    public $timestamps = false;

    protected $fillable = [
        'id_school',
        'id_personal',
        'fecha_inicio',
        'fecha_fin',
        'activo',
    ];

    public function school()
    {
        return $this->belongsTo(School::class, 'id_school', 'id_school');
    }

    public function personal()
    {
        return $this->belongsTo(Personal::class, 'id_personal', 'id_personal');
    }
}