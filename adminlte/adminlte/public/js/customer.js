document.addEventListener('DOMContentLoaded', () => {
const token = localStorage.getItem('token');
  const API_URL = '/api/customers';
  let dataTable;

  function initTable() {
    dataTable = $('#customerTable').DataTable({
      responsive: true,
      autoWidth: false,
      ajax: {
        url: API_URL,
        type: 'GET',
        headers: { 'Authorization': `Bearer ${token}` },
        dataSrc: function (json) {
          if (json.error) {
            Swal.fire('Error', json.error, 'error');
            return [];
          }
          return json.data || [];
        },
        error: function(xhr) {
          if (xhr.status === 401 || xhr.status === 403) {
            localStorage.removeItem('token');
            window.location.href = '/login';
          } else {
            Swal.fire('Error', 'Gagal memuat data customer', 'error');
          }
        }
      },
      columns: [
        { data: 'id' },
        { data: 'kode_customer' },
        { data: 'nama_customer' },
        { data: 'alamat', defaultContent: '-' },
        { data: 'telepon', defaultContent: '-' },
        {
          data: null,
          render: function(data, type, row) {
            const alamat = (row.alamat || '').replace(/"/g, '&quot;');
            return `
              <button class="btn btn-sm btn-info btn-edit" data-id="${row.id}" data-kode="${row.kode_customer}" data-nama="${row.nama_customer}" data-alamat="${alamat}" data-telepon="${row.telepon || ''}"><i class="fas fa-edit"></i> Edit</button>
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

  $('#btnAddCustomer').on('click', function() {
    $('#customerForm')[0].reset();
    $('#customerId').val('');
    $('#modalTitle').text('Tambah Customer');
    $('#modalError').addClass('d-none').text('');
  });

  $('#customerTable tbody').on('click', '.btn-edit', function() {
    const id = $(this).data('id');
    const kode = $(this).data('kode');
    const nama = $(this).data('nama');
    const alamat = $(this).data('alamat');
    const telepon = $(this).data('telepon');

    $('#customerForm')[0].reset();
    $('#customerId').val(id);
    $('#kode_customer').val(kode);
    $('#nama_customer').val(nama);
    $('#alamat').val(alamat);
    $('#telepon').val(telepon);
    $('#modalTitle').text('Edit Customer');
    $('#modalError').addClass('d-none').text('');
    $('#customerModal').modal('show');
  });

  $('#customerForm').on('submit', async function(e) {
    e.preventDefault();

    const id = $('#customerId').val();
    const isEdit = !!id;
    const url = isEdit ? `${API_URL}/${id}` : API_URL;
    const method = isEdit ? 'PUT' : 'POST';

    const payload = {
      kode_customer: $('#kode_customer').val(),
      nama_customer: $('#nama_customer').val(),
      alamat: $('#alamat').val(),
      telepon: $('#telepon').val()
    };

    const btnSave = $('#btnSaveCustomer');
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

      $('#customerModal').modal('hide');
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

  $('#customerTable tbody').on('click', '.btn-delete', function() {
    const id = $(this).data('id');

    Swal.fire({
      title: 'Apakah Anda yakin?',
      text: "Data customer ini akan dihapus permanen!",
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
            headers: { 'Authorization': `Bearer ${token}` }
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
