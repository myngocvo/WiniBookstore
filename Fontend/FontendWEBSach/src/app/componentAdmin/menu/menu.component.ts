import {NestedTreeControl} from '@angular/cdk/tree';
import {Component} from '@angular/core';
import {MatTreeNestedDataSource, MatTreeModule} from '@angular/material/tree';
import { Router } from '@angular/router';

import { NotifyService } from 'src/services/notify/notify.service';
interface FoodNode {
  name: string;
  children?: FoodNode[];
}

const TREE_DATA: FoodNode[] = [
  {
    name: 'Fruit',
    children: [{name: 'Apple'}, {name: 'Banana'}, {name: 'Fruit loops'}],
  },
  {
    name: 'Vegetables',
    children: [
      {
        name: 'Green',
        children: [{name: 'Broccoli'}, {name: 'Brussels sprouts'}],
      },
      {
        name: 'Orange',
        children: [{name: 'Pumpkins'}, {name: 'Carrots'}],
      },
    ],
  },
];

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent {
  treeControl = new NestedTreeControl<FoodNode>(node => node.children);
  dataSource = new MatTreeNestedDataSource<FoodNode>();

  constructor(public notify: NotifyService, private router:Router) {
    this.dataSource.data = TREE_DATA;
  }
  hasChild = (_: number, node: FoodNode) => !!node.children && node.children.length > 0;

  async logout()
{
  const ok = await this.notify.confirm('Bạn có chắc muốn đăng xuất khỏi trang quản trị?', {
    title: 'Đăng xuất?', confirmText: 'Đăng xuất', cancelText: 'Ở lại', danger: true, icon: 'logout',
  });
  if (!ok) return;
  localStorage.removeItem('user_token');
  this.notify.success('Hẹn gặp lại bạn!', { title: 'Đăng xuất thành công' })
  this.router.navigate(['admin'])
}
}
