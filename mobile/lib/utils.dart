const List<String> mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

String cap(String s) => s.isEmpty ? s : s[0].toUpperCase() + s.substring(1);

// DateTime -> 'YYYY-MM-DD'
String ymd(DateTime d) =>
    '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

// MySQL DECIMAL values come as strings ("297.00"), so convert safely to number
num n(dynamic v) => v is num ? v : (num.tryParse('$v') ?? 0);
