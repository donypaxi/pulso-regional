<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Personal extends Model
{
    protected $table = 'personals';
    protected $primaryKey = 'id_personal';
    public $timestamps = true;

    protected $fillable = [
        'dni',
        'nombre',
        'apellidos'
    ];

    public function user()
    {
        return $this->hasOne(User::class, 'id_personal', 'id_personal');
    }
}