using System;
using BCrypt.Net;

class Program
{
    static void Main()
    {
        string hash = BCrypt.Net.BCrypt.HashPassword("TrustIDS@2026", 11);
        Console.WriteLine(hash);
    }
}
