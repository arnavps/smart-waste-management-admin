const dns = require('dns');

console.log('Resolving db.kgtxrandqqzkljeojhcb.supabase.co...');
dns.lookup('db.kgtxrandqqzkljeojhcb.supabase.co', (err, address, family) => {
    if (err) {
        console.error('Lookup failed:', err);
    } else {
        console.log('Address:', address);
        console.log('Family: IPv' + family);
    }
});
