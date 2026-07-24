document.addEventListener('DOMContentLoaded', () => {
const token = localStorage.getItem('token');
  const API_URL = '/api/products';
  let dataTable;

  function initTable() {
    dataTable = $('#productTable').DataTable({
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
            Swal.fire('Error', 'Gagal memuat data product', 'error');
          }
        }
      },
      columns: [
        { data: 'id' },
        { data: 'kode_barang' },
        { data: 'name' },
        {
          data: 'price',
          render: function(data) {
            return 'Rp ' + Number(data).toLocaleString('id-ID');
          }
        },
        { data: 'stock' },
        {
          data: null,
          render: function(data, type, row) {
            return `
              <button class="btn btn-sm btn-info btn-edit" data-id="${row.id}" data-kode="${row.kode_barang}" data-name="${row.name}" data-price="${row.price}" data-stock="${row.stock}"><i class="fas fa-edit"></i> Edit</button>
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

  $('#btnAddProduct').on('click', function() {
    $('#productForm')[0].reset();
    $('#productId').val('');
    $('#modalTitle').text('Tambah Product');
    $('#modalError').addClass('d-none').text('');
  });

  $('#productTable tbody').on('click', '.btn-edit', function() {
    const id = $(this).data('id');
    const kode = $(this).data('kode');
    const name = $(this).data('name');
    const price = $(this).data('price');
    const stock = $(this).data('stock');

    $('#productForm')[0].reset();
    $('#productId').val(id);
    $('#kode_barang').val(kode);
    $('#name').val(name);
    $('#price').val(price);
    $('#stock').val(stock);
    $('#modalTitle').text('Edit Product');
    $('#modalError').addClass('d-none').text('');
    $('#productModal').modal('show');
  });

  $('#productForm').on('submit', async function(e) {
    e.preventDefault();

    const id = $('#productId').val();
    const isEdit = !!id;
    const url = isEdit ? `${API_URL}/${id}` : API_URL;
    const method = isEdit ? 'PUT' : 'POST';

    const payload = {
      kode_barang: $('#kode_barang').val(),
      name: $('#name').val(),
      price: parseFloat($('#price').val()),
      stock: parseInt($('#stock').val() || 0, 10)
    };

    const btnSave = $('#btnSaveProduct');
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

      $('#productModal').modal('hide');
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

  $('#productTable tbody').on('click', '.btn-delete', function() {
    const id = $(this).data('id');

    Swal.fire({
      title: 'Apakah Anda yakin?',
      text: "Data product ini akan dihapus permanen!",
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
