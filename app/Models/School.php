<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class School extends Model
{
    protected $table = 'schools';
    protected $primaryKey = 'id_school';
    public $timestamps = true;

    protected $fillable = [
        'school',
        'id_personal',
    ];
}