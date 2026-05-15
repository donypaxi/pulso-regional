<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use App\Models\Personal;
use App\Models\Role;

class User extends Authenticatable
{
    use Notifiable;

    protected $table = 'users';

    protected $primaryKey = 'id_user';

    protected $fillable = [
        'id_role',
        'id_personal',
        'password'
    ];

    protected $hidden = [
        'password',
        'remember_token'
    ];

    public function personal()
    {
        return $this->belongsTo(Personal::class,'id_personal','id_personal');
    }

    public function role()
    {
        return $this->belongsTo(Role::class,'id_role','id_role');
    }
}