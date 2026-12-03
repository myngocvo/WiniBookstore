import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ABOUT, Branch } from './about.data';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css'],
})
export class AboutComponent implements OnInit {
  readonly about = ABOUT;
  selected: Branch = ABOUT.branches[0];
  mapUrl!: SafeResourceUrl;
  openFaq = 0;

  constructor(private sanitizer: DomSanitizer, private route: ActivatedRoute) { }

  ngOnInit() {
    this.selectBranch(this.selected);
    // /about#chi-nhanh → cuộn tới danh sách chi nhánh
    this.route.fragment.subscribe(f => {
      if (f) setTimeout(() => document.getElementById(f)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    });
  }

  selectBranch(b: Branch) {
    this.selected = b;
    const q = encodeURIComponent(`${b.address}, ${b.city}`);
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`https://maps.google.com/maps?q=${q}&z=16&output=embed`);
  }

  directions(b: Branch): string {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.address}, ${b.city}`)}`;
  }

  toggleFaq(i: number) {
    this.openFaq = this.openFaq === i ? -1 : i;
  }

  scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
