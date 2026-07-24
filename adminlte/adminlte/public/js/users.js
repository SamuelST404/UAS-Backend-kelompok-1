document.addEventListener('DOMContentLoaded', () => {
const token = localStorage.getItem('token');
  const API_URL = '/api/users';
  let dataTable;

  // Initialize DataTable
  function initTable() {
    dataTable = $('#usersTable').DataTable({
      responsive: true,
      autoWidth: false,
      ajax: {
        url: API_URL,
        type: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        dataSrc: function (json) {
          if (json.error) {
            Swal.fire('Error', json.error, 'error');
            return [];
          }
          return json.data || [];
        },
        error: function(xhr, error, code) {
          if (xhr.status === 401 || xhr.status === 403) {
             localStorage.removeItem('token');
             window.location.href = '/login';
          } else {
             Swal.fire('Error', 'Gagal memuat data pengguna', 'error');
          }
        }
      },
      columns: [
        { data: 'id' },
        { data: 'email' },
        { 
          data: null,
          render: function(data, type, row) {
            return `
              <button class="btn btn-sm btn-info btn-edit" data-id="${row.id}" data-email="${row.email}"><i class="fas fa-edit"></i> Edit</button>
              <button class="btn btn-sm btn-danger btn-delete" data-id="${row.id}"><i class="fas fa-trash"></i> Hapus</button>
            `;
          },
          orderable: false,
          searchable: false
        }
      ]
    });
  }

  initTable();

  // Handle Modal Add User
  $('#btnAddUser').on('click', function() {
    $('#userForm')[0].reset();
    $('#userId').val('');
    $('#modalTitle').text('Tambah Pengguna');
    $('#password').prop('required', true);
    $('#passwordHelp').hide();
    $('#modalError').addClass('d-none').text('');
  });

  // Handle Modal Edit User (Delegated Event)
  $('#usersTable tbody').on('click', '.btn-edit', function() {
    const id = $(this).data('id');
    const email = $(this).data('email');

    $('#userForm')[0].reset();
    $('#userId').val(id);
    $('#email').val(email);
    $('#modalTitle').text('Edit Pengguna');
    
    // Tampilkan field password saat edit karena API backend (newapi) mewajibkan password untuk PUT
    $('#passwordGroup').show();
    $('#password').prop('required', true);
    
    $('#modalError').addClass('d-none').text('');
    $('#userModal').modal('show');
  });

  // Tampilkan kembali field password saat form reset (tambah user)
  $('#userModal').on('hidden.bs.modal', function () {
    $('#passwordGroup').show();
  });

  // Handle Form Submit (Add/Edit)
  $('#userForm').on('submit', async function(e) {
    e.preventDefault();
    
    const id = $('#userId').val();
    const isEdit = !!id;
    const url = isEdit ? `${API_URL}/${id}` : API_URL;
    const method = isEdit ? 'PUT' : 'POST';
    
    const payload = {
      email: $('#email').val(),
      password: $('#password').val()
    };

    const btnSave = $('#btnSaveUser');
    const originalText = btnSave.text();
    btnSave.prop('disabled', true).text('Menyimpan...');
    $('#modalError').addClass('d-none');

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan');
      }

      $('#userModal').modal('hide');
      Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: data.message,
        timer: 1500,
        showConfirmButton: false
      });
      dataTable.ajax.reload(null, false);
    } catch (error) {
      $('#modalError').removeClass('d-none').text(error.message);
    } finally {
      btnSave.prop('disabled', false).text(originalText);
    }
  });

  // Handle Delete User
  $('#usersTable tbody').on('click', '.btn-delete', function() {
    const id = $(this).data('id');
    
    Swal.fire({
      title: 'Apakah Anda yakin?',
      text: "Data pengguna ini akan dihapus permanen!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Gagal menghapus');
          }

          Swal.fire('Terhapus!', data.message, 'success');
          dataTable.ajax.reload(null, false);
        } catch (error) {
          Swal.fire('Error', error.message, 'error');
        }
      }
    });
  });

});
