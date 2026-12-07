rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // GANTI dengan email Google admin (boleh lebih dari satu)
    function isAdmin() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email in ['GANTI_EMAIL_ADMIN@gmail.com'];
    }
    // Status kursi: publik (tanpa data pribadi)
    match /seats/{id} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasOnly(['d','t','seat','pkg','st','oid'])
        && request.resource.data.pkg in ['s','m','n']
        && request.resource.data.st == 'held';
      allow update, delete: if isAdmin();
    }
    // Data pembeli + bukti bayar: hanya admin yang boleh baca
    match /orders/{id} {
      allow read: if isAdmin();
      allow create: if request.resource.data.keys().hasOnly(['name','wa','d','t','seats','pkg','total','status','at'])
        && request.resource.data.status == 'menunggu'
        && request.resource.data.name.size() < 80
        && request.resource.data.seats.size() <= 16;
      allow update: if isAdmin() || (
        resource.data.status == 'menunggu'
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['proof','status','paidAt'])
        && request.resource.data.status == 'bukti'
        && request.resource.data.proof.size() < 900000);
      allow delete: if isAdmin();
    }
  }
}
